import { useId } from "react";
import { t, useLang } from "@/i18n";
import { chooseAppearance, useAppearance, type AppearanceChoice } from "@/lib/planet-background";

const OPTIONS: Array<{ value: AppearanceChoice; label: string }> = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Auto" },
];

/** Light, Dark or Auto (Auto follows the device). Same look as the other radio choices on the page. */
export function AppearanceToggle() {
  useLang(); // Re-render when the language changes.
  const name = useId();
  const hintId = useId();
  const { choice } = useAppearance();
  return (
    <fieldset aria-describedby={hintId}>
      <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("Appearance")}</legend>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {OPTIONS.map((o) => (
          <label
            key={o.value}
            className={`cursor-pointer rounded-md border px-3 py-1.5 text-sm font-medium ${choice === o.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}
          >
            <input type="radio" name={name} value={o.value} className="sr-only" checked={choice === o.value} onChange={() => chooseAppearance(o.value)} />
            {t(o.label)}
          </label>
        ))}
      </div>
      <span id={hintId} className="sr-only">{t("Auto follows your device setting")}</span>
    </fieldset>
  );
}
