// Keep the option order stable in native menus, including mixed RTL/LTR text.
const ulsterScots: Record<string, string> = {
  "en": "Ulster Scots",
  "es": "escocés del Úlster",
  "fr": "écossais d’Ulster",
  "de": "Ulster-Schottisch",
  "pt-BR": "escocês do Ulster",
  "nl": "Schots",
  "sv": "Skotska",
  "fi": "Skotti",
  "ru": "шотландский",
  "zh-Hans": "低地苏格兰语",
  "zh-Hant": "低地蘇格蘭語",
  "ar": "الإسكتلندية",
  "fa": "اسکاتس",
  "he": "סקוטית",
  "hi": "स्कॉट्स",
  "tr": "İskoçça",
  "ga": "Albainis Uladh",
  "sco-ulster": "Ulstèr-Scotch",
  "vi": "Tiếng Scots",
  "ko": "얼스터 스코트어",
  "sk": "Ulsterská škótčina",
  "hr": "Ulsterski škotski",
  "sr": "Алстерски шкотски",
  "el": "Σκωτικά",
  "it": "scozzese dell’Ulster",
  "cy": "Sgoteg Wlster",
  "gd": "Albais Uladh",
  "ur": "السٹر اسکاٹس",
  "ja": "アルスター・スコッツ語",
  "bn": "আলস্টার স্কটস",
  "id": "Skots Ulster",
  "sw": "Kiskoti cha Ulster"
};
const inUlsterScots: Record<string, string> = {
  "en": "Inglis",
  "es": "Spainyie",
  "fr": "French",
  "de": "German",
  "pt-BR": "Portuguese",
  "nl": "Dutch",
  "sv": "Swadish",
  "fi": "Finnish",
  "ru": "Roushie",
  "zh-Hans": "Semplefeey'd Cheenese",
  "zh-Hant": "Tradeetional Cheenese",
  "ar": "Arabic",
  "fa": "Persie",
  "he": "Ebrew",
  "hi": "Hindi",
  "tr": "Turkis",
  "ga": "Erse",
  "sco-ulster": "Ulstèr-Scotch",
  "vi": "Vietnamese",
  "ko": "Korean",
  "sk": "Slovak",
  "hr": "Croatian",
  "sr": "Serbian",
  "el": "Greek",
  "it": "Italian",
  "cy": "Welsh",
  "gd": "Scots Gaelic",
  "ur": "Urdu",
  "ja": "Japanese",
  "bn": "Bengali",
  "id": "Indonesian",
  "sw": "Swahili"
};
const formatters = new Map<string, Intl.DisplayNames>();

export function languageOption(label: string, target: string, current: string): string {
  if (target === current) return label;
  let translated: string | undefined;
  if (current === "sco-ulster") {
    translated = inUlsterScots[target];
  } else if (target === "sco-ulster") {
    translated = ulsterScots[current];
  } else if (typeof Intl.DisplayNames === "function") {
    let names = formatters.get(current);
    if (!names) {
      names = new Intl.DisplayNames([current, "en"], { type: "language", fallback: "none" });
      formatters.set(current, names);
    }
    translated = names.of(target);
  }
  if (!translated || translated.toLowerCase() === label.toLowerCase()) return label;
  return `\u2068${label}\u2069 · \u2068${translated}\u2069`;
}
