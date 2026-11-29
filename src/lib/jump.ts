/** Scroll to a section heading (`<id>-h`) and move focus there, so keyboard and screen reader users land on it too. */
export function jumpTo(id: string): void {
  const el = document.getElementById(`${id}-h`);
  if (!el) return;
  el.setAttribute("tabindex", "-1");
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  el.focus({ preventScroll: true });
}
