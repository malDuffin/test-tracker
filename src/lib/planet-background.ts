// Planet sends only the resolved colour mode and one of its six chrome hues.
const palette = /^(light|dark)-(15|75|195|255|300|320)$/;
const parentHosts = new Set([
  "https://rarediseaseplanet.com",
  "https://www.rarediseaseplanet.com",
  "https://rare-disease-planet.lovable.app",
  "https://rarediseasebody.com",
  "https://www.rarediseasebody.com",
  "https://rare-disease-body.lovable.app",
  "https://exoneditor.com",
  "https://www.exoneditor.com",
  "https://exon-editor.lovable.app",
]);
export function inheritedTheme() {
  return typeof document === "undefined"
    ? undefined
    : document.documentElement.dataset["rdpTheme"];
}
function apply(theme: unknown) {
  if (
    typeof theme !== "string" ||
    !palette.test(theme) ||
    inheritedTheme() === theme
  )
    return;
  const root = document.documentElement;
  const [mode, hue] = theme.split("-") as [string, string];
  root.dataset["rdpTheme"] = theme;
  root.dataset["rdpMode"] = mode;
  root.style.setProperty("--rdp-hue", hue);
  window.dispatchEvent(new Event("rdp-theme-change"));
}
export function installPlanetTheme() {
  if (typeof window === "undefined") return;
  apply(new URLSearchParams(location.search).get("rdpTheme"));
  window.addEventListener("message", (event) => {
    if (
      window.parent === window ||
      event.source !== window.parent ||
      event.data?.type !== "rdp:background"
    )
      return;
    if (parentHosts.has(event.origin)) apply(event.data.theme);
  });
}
