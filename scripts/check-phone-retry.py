"""Test a local production build using Chromium touch emulation and a failed first request."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import argparse
import json
import os
import shutil

from playwright.sync_api import expect, sync_playwright


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def serve(build):
    if not (build / "index.html").exists():
        raise SystemExit("Run bun run build first.")
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(build))) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def run(browser, url, args, code, locale, width=360):
    page = browser.new_page(
        viewport={"width": width, "height": 800 if width == 360 else 640},
        device_scale_factor=2, has_touch=True, is_mobile=True, locale=locale,
        user_agent="Mozilla/5.0 (Linux; Android 12; Android Phone) AppleWebKit/537.36 "
                   "(KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36",
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    requests = []

    def fail_first(route):
        requests.append(route.request.url)
        if len(requests) == 1:
            route.fulfill(status=503, body="Unavailable")
        else:
            route.continue_()

    def capture(stage):
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if args.output:
            page.screenshot(path=args.output / f"after-{code}-{stage}.png")

    page.route("**/data/catalogue.json", fail_first)
    page.goto(f"{url}?lang={code}", wait_until="networkidle")
    expect(page.locator("#lang")).to_have_value(code)
    page.wait_for_function("code=>document.documentElement.lang === code", arg=code)
    assert not requests
    box = page.locator("input[role=combobox]")
    box.evaluate("e=>e.scrollIntoView({block:'center'})")
    box.tap()
    box.fill("Duchenne")
    retry = page.locator('[role=alert] button')
    retry.wait_for(state="visible")
    capture("retry")
    print(code, retry.inner_text(), flush=True)
    dictionary = json.loads((args.build / "i18n" / f"{code}.json").read_text(encoding="utf-8"))
    assert retry.inner_text() == dictionary["Try again"]
    assert dictionary["Could not load the list of conditions."] in page.get_by_role("alert").inner_text()
    assert retry.bounding_box()["height"] >= 44
    retry.tap()
    options = page.locator('[role=listbox] [role=option]')
    options.first.wait_for(state="visible")
    # The existing touch blur handler used to close results 150 ms after the retry tap.
    page.wait_for_timeout(250)
    assert box.input_value() == "Duchenne"
    assert box.evaluate("e => document.activeElement === e && e.getAttribute('aria-expanded') === 'true'")
    assert "DMD" in options.first.inner_text()
    assert not page.get_by_role("alert").count()
    capture("recovered")
    options.first.tap()
    page.wait_for_selector("#map-h")
    assert not errors, errors
    assert len(requests) == 2, requests
    print(code, width, "recovered and opened map", flush=True)
    requests.clear()
    page.goto(f"{url}?lang={code}&gene=DMD&country=KE", wait_until="networkidle")
    retry.tap()
    page.wait_for_selector("#map-h")
    assert len(requests) == 2 and not errors, (requests, errors)
    print(code, "deep link recovered", flush=True)
    page.close()


def check_language_switching(browser, url, build):
    """A pending retry should stay available when the visitor changes languages."""
    page = browser.new_page(viewport={"width": 320, "height": 640}, has_touch=True, is_mobile=True)
    page.route("**/data/catalogue.json", lambda route: route.fulfill(status=503))
    page.goto(f"{url}?lang=en&size=xl&contrast=high")
    box = page.locator("input[role=combobox]")
    box.fill("Duchenne")
    alert = page.get_by_role("alert")
    button = alert.get_by_role("button")
    picker = page.locator("#lang")
    codes = picker.locator("option").evaluate_all("options => options.map(o => o.value)")
    assert codes
    for code in codes:
        picker.select_option(code)
        dictionary = json.loads((build / "i18n" / f"{code}.json").read_text(encoding="utf-8"))
        expect(button).to_have_text(dictionary["Try again"])
        expect(alert).to_contain_text(dictionary["Could not load the list of conditions."])
        assert box.input_value() == "Duchenne"
        assert alert.evaluate("e => e.scrollWidth <= e.clientWidth"), code
        assert button.evaluate("e => e.scrollWidth <= e.clientWidth && e.offsetHeight >= 44"), code
    print(f"{len(codes)} languages shown at 320 px with extra-large text and high contrast")
    page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build", type=Path, default=Path("dist"))
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    with serve(args.build) as url, sync_playwright() as api:
        browser = api.chromium.launch(executable_path=os.getenv("PW_CHROME_PATH") or shutil.which("chromium"))
        try:
            check_language_switching(browser, url, args.build)
            for code, locale in [("sw", "sw-KE"), ("hi", "hi-IN"), ("ar", "ar-EG")]:
                run(browser, url, args, code, locale, 320 if code == "ar" else 360)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
