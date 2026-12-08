/**
 * Test Tracker is one page. Anything else under the site (a mistyped path) shows the 404 page.
 * Known: the base path itself, and its index.html.
 */
export function isKnownPath(pathname: string, base: string): boolean {
  const root = base.replace(/\/?$/, "/");
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return path === root || pathname === `${root}index.html`;
}
