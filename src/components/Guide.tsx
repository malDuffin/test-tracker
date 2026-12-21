import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { t } from "@/i18n";

/**
 * Keep the guide available without pushing the search field off screen on phones.
 * Links with context start open and keep the shortcut to the test map.
 */
export function Guide({ filledName, fromRdp, onJump }: { filledName: string | null; fromRdp: boolean; onJump: (id: string) => void }) {
  const [open, setOpen] = useState(() => !!filledName || fromRdp || !globalThis.matchMedia?.("(max-width: 639px)").matches);
  const toggle = useRef<HTMLButtonElement>(null);
  const steps = filledName
    ? [t("We filled in {{name}} for you.", { name: filledName }), t("Pick where you live, so we can show free routes first."), t("Look at the test map: green means a test looks for that kind of change.")]
    : [t("Pick the condition or gene. Or tap 'No diagnosis yet'."), t("Pick where you live, so we can show free routes first."), t("Look at the test map: green means a test looks for that kind of change.")];
  return (
    <section aria-labelledby="guide-h" className="mt-3 rounded-lg border border-primary bg-card px-3 py-1 shadow-sm">
      <h2 id="guide-h" className="font-semibold">
        <button type="button" ref={toggle} aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 text-start">
          {fromRdp ? t("You came from Rare Disease Planet") : t("New here? Three steps")}
          <ChevronDown size={20} aria-hidden="true" className={open ? "shrink-0 rotate-180" : "shrink-0"} />
        </button>
      </h2>
      <div hidden={!open} className="pb-2">
        <ol className="mt-2 space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
              <span className="pt-1">{s}</span>
            </li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2">
          {filledName && (
            <button type="button" className="min-h-11 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground" onClick={() => { onJump("map"); }}>
              {t("Go to the test map")}
            </button>
          )}
          <button type="button" className="min-h-11 rounded-md border-2 border-border bg-surface px-4 py-2 font-semibold" onClick={() => { setOpen(false); toggle.current?.focus(); }}>
            {t("Close this guide")}
          </button>
        </div>
      </div>
    </section>
  );
}
