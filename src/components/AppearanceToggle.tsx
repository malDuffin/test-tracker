import { useId } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { t, useLang } from "@/i18n";
import { chooseAppearance, useAppearance, type AppearanceChoice } from "@/lib/planet-background";

const ICONS = { light: Sun, dark: Moon, system: Monitor };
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
      <legend className="sr-only text-xs font-semibold sm:not-sr-only uppercase tracking-wide text-muted-foreground">{t("Appearance")}</legend>
      <div className="flex gap-1 sm:mt-1 sm:flex-wrap sm:gap-1.5">
        {OPTIONS.map((o) => {
          const Icon = ICONS[o.value];
          return (
            <label
              key={o.value}
              title={t(o.label)}
              className={`min-w-11 cursor-pointer justify-center rounded-md border px-2 py-1.5 text-sm font-medium sm:px-3 ${choice === o.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}
            >
              <input type="radio" name={name} value={o.value} className="sr-only" checked={choice === o.value} onChange={() => chooseAppearance(o.value)} />
              <Icon size={20} className="sm:hidden" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{t(o.label)}</span>
            </label>
          );
        })}
      </div>
      <span id={hintId} className="sr-only">{t("Auto follows your device setting")}</span>
    </fieldset>
  );
}
