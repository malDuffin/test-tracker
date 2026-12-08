import { lazy, Suspense, useEffect } from "react";
import { initialLanguage, setLanguage, t, useLang } from "@/i18n";

// The animated 404 page (and three.js with it) is its own chunk, loaded only for unknown paths.
const AnimatedNotFound = lazy(() =>
  import("@/components/not-found").then((m) => ({ default: m.NotFoundPage })),
);

const HOME = (import.meta.env?.BASE_URL ?? "/").replace(/\/?$/, "/");

/** The not-found screen for any path other than the app's own: heading, Go to home, and a water animation behind. */
export function NotFoundRoute() {
  const lang = useLang(); // re-render when the language changes
  useEffect(() => {
    void setLanguage(initialLanguage(new URLSearchParams(window.location.search).get("lang")));
  }, []);
  void lang;
  const strings = {
    title: t("Page not found"),
    body: t("This page drifted away. Let's get you back to shore."),
    home: t("Go to home"),
    back: t("Go back"),
  };
  return (
    <Suspense fallback={<NotFoundBasic strings={strings} />}>
      <AnimatedNotFound strings={strings} homeHref={HOME} />
    </Suspense>
  );
}

/** Shown for the instant while the animated page loads: heading, text and the Go to home button. */
function NotFoundBasic({ strings }: { strings: { title: string; body: string; home: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-3xl font-bold text-foreground">
          <span className="sr-only">404. </span>
          {strings.title}
        </h1>
        <p className="mt-3 text-base text-muted-foreground">{strings.body}</p>
        <div className="mt-6">
          <a
            href={HOME}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground"
          >
            {strings.home}
          </a>
        </div>
      </div>
    </main>
  );
}
