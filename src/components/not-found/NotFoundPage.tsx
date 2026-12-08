import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { NotFoundScene } from "./NotFoundScene";
import "./not-found.css";

export interface NotFoundStrings {
  /** Heading, for example "Page not found". */
  title: string;
  /** One friendly sentence under the heading. */
  body: string;
  /** Label for the button that goes to the home page. */
  home: string;
  /** Label for the button that goes back one step. */
  back: string;
}

export interface NotFoundPageProps {
  strings: NotFoundStrings;
  /** Where "Go to home" points. Defaults to "/". */
  homeHref?: string;
  /** Optional router navigation. When given, a plain click uses it instead of a full page load. */
  onHome?: () => void;
  /** Extra small content under the buttons (for example a developer note). */
  footer?: ReactNode;
}

const buttonBase =
  "inline-flex min-h-12 min-w-36 items-center justify-center rounded-full px-7 text-base font-semibold " +
  "transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " +
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * A 404 page with a floating 4-0-4 on simulated water behind it. The heading and
 * the Go to home button are real HTML and visible immediately; the animation only
 * ever sits behind them, and a static CSS version stands in whenever the animation
 * is switched off (reduced motion, no WebGL, data saver, a slow phone).
 */
export function NotFoundPage({ strings, homeHref = "/", onHome, footer }: NotFoundPageProps) {
  const pageRef = useRef<HTMLElement>(null);
  const accentRef = useRef<HTMLAnchorElement>(null);
  const [live, setLive] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  useEffect(() => {
    setCanGoBack(window.history.length > 1);
  }, []);

  const onLiveChange = useCallback((value: boolean) => setLive(value), []);

  const handleHome = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHome) return;
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onHome();
  };

  return (
    <main
      ref={pageRef}
      className="nf-page bg-background text-foreground"
      data-testid="not-found-page"
      data-live={live ? "true" : "false"}
    >
      <div className="nf-backdrop" aria-hidden="true">
        <div className="nf-static text-primary">
          <span className="nf-static-digits">404</span>
          <svg className="nf-wave nf-wave-back" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0 40 C150 10 300 70 450 40 S750 10 900 40 S1100 70 1200 40 V120 H0 Z" />
          </svg>
          <svg className="nf-wave nf-wave-front" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0 50 C150 80 300 20 450 50 S750 80 900 50 S1100 20 1200 50 V120 H0 Z" />
          </svg>
        </div>
        <NotFoundScene pageRef={pageRef} accentRef={accentRef} onLiveChange={onLiveChange} />
      </div>

      <div className="nf-content">
        <h1 className="text-balance text-3xl font-bold tracking-tight sm:text-5xl">
          <span className="sr-only">404. </span>
          {strings.title}
        </h1>
        <p className="mt-3 max-w-md text-balance text-base text-muted-foreground sm:text-lg">
          {strings.body}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            ref={accentRef}
            href={homeHref}
            onClick={handleHome}
            className={`${buttonBase} bg-primary text-primary-foreground shadow-lg hover:opacity-90`}
          >
            {strings.home}
          </a>
          {canGoBack ? (
            <button
              type="button"
              onClick={() => window.history.back()}
              className={`${buttonBase} border border-border bg-background/70 text-foreground backdrop-blur hover:bg-muted`}
            >
              {strings.back}
            </button>
          ) : null}
        </div>
        {footer ? <div className="mt-6 text-sm text-muted-foreground">{footer}</div> : null}
      </div>
    </main>
  );
}
