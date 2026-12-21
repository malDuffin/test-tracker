import { useId, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { unitsFromEcoRIkb, type SubtypeChoice, type SubtypeSet } from "@/data/subtypes";
import { t, useLang } from "@/i18n";
import type { Catalogue, Condition } from "@/lib/catalogue";
import { COUNTRY_CODES } from "@/data/countries";
import { SYMPTOMS } from "@/data/symptoms";
import { countryName } from "@/lib/format";

export type Doctor = "yes" | "no" | "unsure";

export function ConditionSearch({ catalogue, value, onPick, initialText, onSearchStart, loading, onRetry }: {
  catalogue: Catalogue | null;
  value: Condition | null;
  onPick: (c: Condition | null) => void;
  initialText?: string;
  onSearchStart: () => void;
  loading: boolean;
  onRetry?: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(initialText ?? value?.label ?? "");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const id = useId();
  const results = useMemo(() => (catalogue && q && q !== value?.label ? catalogue.search(q) : []), [catalogue, q, value]);
  const pick = (c: Condition) => {
    onPick(c);
    setQ(c.label);
    setOpen(false);
  };
  return (
    <div className="relative">
      <label htmlFor={`${id}-in`} className="block font-medium">{t("Condition or gene")}</label>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">{t("For example Duchenne, Angelman syndrome or KDM5B")}</p>
      <input
        ref={input}
        id={`${id}-in`}
        type="text"
        role="combobox"
        aria-expanded={open && results.length > 0}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-describedby={onRetry ? `${id}-hint ${id}-error` : `${id}-hint`}
        aria-activedescendant={open && results[active] ? `${id}-opt-${active}` : undefined}
        autoComplete="off"
        className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base placeholder:text-muted-foreground"
        value={q}
        placeholder={t("Start typing a name")}
        aria-busy={loading}
        onChange={(e) => {
          if (!catalogue) onSearchStart();
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
          if (value && e.target.value !== value.label) onPick(null);
        }}
        onFocus={() => { onSearchStart(); setOpen(true); }}
        onBlur={() => setTimeout(() => {
          // The retry button can return focus before this delayed touch dismissal runs.
          if (document.activeElement !== input.current) setOpen(false);
        }, 150)}
        onKeyDown={(e) => {
          if (!results.length) return;
          if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); setOpen(true); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          else if (e.key === "Enter" && open) { e.preventDefault(); pick(results[active].c); }
          else if (e.key === "Escape") setOpen(false);
        }}
      />
      {loading && <p role="status" className="mt-1 text-sm">{t("Loading conditions…")}</p>}
      {onRetry && (
        <div role="alert" className="mt-2 rounded-lg border border-border bg-accent p-3">
          <p id={`${id}-error`} className="text-sm font-medium">{t("Could not load the list of conditions.")}</p>
          <button
            type="button"
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground sm:w-auto"
            onClick={() => {
              onRetry();
              // Reopen the existing search without a second tap. Leave deep links alone.
              if (q.trim()) input.current?.focus();
            }}
          >
            <RefreshCw aria-hidden="true" size={17} className="shrink-0" />
            {t("Try again")}
          </button>
        </div>
      )}
      {open && results.length > 0 && (
        <ul id={`${id}-list`} role="listbox" className="sm:absolute z-20 mt-2 max-h-[min(18rem,40dvh)] w-full overflow-auto overscroll-contain rounded-md border border-border bg-surface shadow-lg">
          {results.map((r, i) => (
            <li
              id={`${id}-opt-${i}`}
              key={r.c.label}
              role="option"
              aria-selected={i === active}
              className={`min-h-11 cursor-pointer px-3 py-2.5 ${i === active ? "bg-accent" : ""}`}
              onMouseDown={(e) => { e.preventDefault(); pick(r.c); }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="font-medium">{r.c.label}</span>
              {r.c.genes.length > 0 && <span className="ml-2 text-sm text-muted-foreground">{r.c.genes.slice(0, 4).join(", ")}{r.c.genes.length > 4 ? " …" : ""}</span>}
            </li>
          ))}
        </ul>
      )}
      {catalogue && q.length >= 2 && !value && results.length === 0 && (
        <p className="mt-1 text-sm" role="status">{t("We could not find that name. Try another spelling, the gene name, or choose 'No diagnosis yet'.")}</p>
      )}
    </div>
  );
}

export function VariantInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block font-medium">{t("The exact change, if you know it (optional)")}</label>
      <p id={`${id}-h`} className="text-sm text-muted-foreground">{t("Copy it from a report, for example c.1234A>G, deletion of exons 45 to 50, or CGG repeat. It is not saved.")}</p>
      <input id={id} aria-describedby={`${id}-h`} type="text" autoComplete="off" className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Toggle({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} onClick={onClick}
      className={`rounded-md border px-3 py-2 text-start text-[15px] font-medium ${pressed ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}>
      {children}
    </button>
  );
}

/** Repeat units: Unknown by default, then a slider for units or for an EcoRI size in kb (estimate). */
function RepeatPicker({ value, onChange }: { value: SubtypeChoice; onChange: (c: SubtypeChoice) => void }) {
  const id = useId();
  const [mode, setMode] = useState<"unknown" | "ru" | "kb">(value.ru != null ? "ru" : "unknown");
  const [kb, setKb] = useState(18);
  const est = mode === "kb" ? unitsFromEcoRIkb(kb) : null;
  const ru = value.ru ?? 4;
  return (
    <div className="mt-3">
      <p className="font-medium" id={`${id}-l`}>{t("Number of D4Z4 repeat units, if your report gives it")}</p>
      <div className="mt-1 flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-l`}>
        <Toggle pressed={mode === "unknown"} onClick={() => { setMode("unknown"); onChange({ ...value, ru: null }); }}>{t("Unknown")}</Toggle>
        <Toggle pressed={mode === "ru"} onClick={() => { setMode("ru"); onChange({ ...value, ru }); }}>{t("Repeat units")}</Toggle>
        <Toggle pressed={mode === "kb"} onClick={() => { setMode("kb"); onChange({ ...value, ru: unitsFromEcoRIkb(kb) }); }}>{t("A size in kb (older test)")}</Toggle>
      </div>
      {mode === "ru" && (
        <div className="mt-2">
          <label htmlFor={`${id}-ru`} className="block text-sm">{t("Repeat units: {{n}}", { n: ru })}</label>
          <input id={`${id}-ru`} type="range" min={1} max={Math.max(40, ru)} step={1} value={ru} className="w-full accent-[hsl(var(--primary))]"
            aria-valuetext={t("{{n}} repeat units", { n: ru })} onChange={(e) => onChange({ ...value, ru: Number(e.target.value) })} />
        </div>
      )}
      {mode === "kb" && (
        <div className="mt-2">
          <label htmlFor={`${id}-kb`} className="block text-sm">{t("EcoRI size: {{kb}} kb", { kb })}</label>
          <input id={`${id}-kb`} type="range" min={8} max={60} step={1} value={kb} className="w-full accent-[hsl(var(--primary))]"
            aria-valuetext={`${kb} kb`} onChange={(e) => { const k = Number(e.target.value); setKb(k); onChange({ ...value, ru: unitsFromEcoRIkb(k) }); }} />
          <p className="mt-1 text-sm" aria-live="polite">{est != null ? t("Estimate: about {{n}} repeat units", { n: est }) : t("Too small to estimate.")}</p>
          <p className="text-sm text-muted-foreground">{t("Estimate = (kb minus 5) divided by 3.3. This is only an estimate and does not fit every lab method (not EcoRI/BlnI). If your report gives repeat units, use that number.")}</p>
        </div>
      )}
    </div>
  );
}

export function SubtypePicker({ set, value, onChange }: { set: SubtypeSet; value: SubtypeChoice; onChange: (c: SubtypeChoice) => void }) {
  const id = useId();
  const [kb, setKb] = useState("");
  const opt = set.options.find((o) => o.id === value.id) ?? set.options[0];
  const est = kb.trim() ? unitsFromEcoRIkb(Number(kb.replace(",", "."))) : null;
  return (
    <fieldset>
      <legend className="font-medium">{t(set.question)}</legend>
      <p id={`${id}-h`} className="text-sm text-muted-foreground">{t("Pick Unknown if you are not sure. The type changes which test you need.")}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-describedby={`${id}-h`}>
        {set.options.map((o) => (
          <Toggle key={o.id} pressed={value.id === o.id} onClick={() => onChange({ ...value, id: o.id })}>{t(o.label)}</Toggle>
        ))}
      </div>
      {opt.helper && <p className="mt-2 rounded bg-accent px-3 py-2 text-sm">{t(opt.helper)}</p>}
      {opt.custom && (
        <div className="mt-2">
          <label htmlFor={`${id}-c`} className="block font-medium">{t("What does your report say?")}</label>
          <input id={`${id}-c`} type="text" autoComplete="off" maxLength={200} className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base"
            value={value.custom ?? ""} onChange={(e) => onChange({ ...value, custom: e.target.value })} />
          <p className="mt-1 text-sm text-muted-foreground">{t("We show it back as written, starting with 'Custom:'. It is not saved.")}</p>
          {(() => {
            const guess = value.custom && set.parseVariant ? set.parseVariant(value.custom) : null;
            const g = guess && guess.id !== "custom" && guess.id !== "unknown" ? set.options.find((o) => o.id === guess.id) : null;
            return g ? <p className="mt-1 text-sm">{t("This looks like: {{type}}.", { type: t(g.label) })}{" "}<button type="button" className="underline" onClick={() => onChange({ id: g.id, ru: guess!.ru ?? null, hap: guess!.hap ?? null, change: guess!.change ?? null })}>{t("Switch to this type")}</button></p> : null;
          })()}
        </div>
      )}
      {opt.repeats && <RepeatPicker value={value} onChange={onChange} />}
      {opt.haplotype && (
        <div className="mt-3">
          <p className="font-medium" id={`${id}-hap`}>{t("Version of chromosome 4 (haplotype), if your report says")}</p>
          <div className="mt-1 flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-hap`}>
            {([[null, "Unknown"], ["4qA", "4qA"], ["4qB", "4qB"], ["4A166", "4A166"]] as const).map(([h, l]) => (
              <Toggle key={l} pressed={(value.hap ?? null) === h} onClick={() => onChange({ ...value, hap: h })}>{t(l)}</Toggle>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  );
}

export function SymptomPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <fieldset>
      <legend className="font-medium">{t("Which areas are affected? Pick any that fit.")}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {SYMPTOMS.map((s) => (
          <label key={s.id} className="flex cursor-pointer items-start gap-2 rounded-md border border-border bg-surface p-2.5">
            <input type="checkbox" className="mt-1 h-4 w-4" checked={value.includes(s.id)} onChange={(e) => onChange(e.target.checked ? [...value, s.id] : value.filter((x) => x !== s.id))} />
            <span>{t(s.label)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CountryPicker({ country, nation, onCountry, onNation }: { country: string | null; nation: string | null; onCountry: (c: string | null) => void; onNation: (n: string | null) => void }) {
  const lang = useLang();
  const id = useId();
  const options = useMemo(() => {
    const compare = new Intl.Collator(lang).compare;
    return COUNTRY_CODES.map((c) => ({ c, n: countryName(c) }))
      .sort((a, b) => compare(a.n, b.n))
      .map((o) => <option key={o.c} value={o.c}>{o.n}</option>);
  }, [lang]);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={id} className="block font-medium">{t("Where do you live?")}</label>
        <select id={id} className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base" value={country ?? ""} onChange={(e) => onCountry(e.target.value || null)}>
          <option value="">{t("Choose a country")}</option>
          {options}
        </select>
      </div>
      {country === "GB" && (
        <div>
          <label htmlFor={`${id}-n`} className="block font-medium">{t("Which part of the UK?")}</label>
          <select id={`${id}-n`} className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2.5 text-base" value={nation ?? ""} onChange={(e) => onNation(e.target.value || null)}>
            <option value="">{t("Show all")}</option>
            <option value="eng">{t("England")}</option>
            <option value="sct">{t("Scotland")}</option>
            <option value="wls">{t("Wales")}</option>
            <option value="nir">{t("Northern Ireland")}</option>
          </select>
        </div>
      )}
    </div>
  );
}

export function DoctorPicker({ value, onChange }: { value: Doctor | null; onChange: (v: Doctor) => void }) {
  const opts: Array<[Doctor, string]> = [["yes", "Yes"], ["no", "No"], ["unsure", "Not sure"]];
  return (
    <fieldset>
      <legend className="font-medium">{t("Do you have a doctor or genetic counsellor who can order a test?")}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {opts.map(([v, l]) => (
          <label key={v} className={`cursor-pointer rounded-md border px-4 py-2 ${value === v ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface"}`}>
            <input type="radio" name="doctor" className="sr-only" checked={value === v} onChange={() => onChange(v)} />
            {t(l)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
