/**
 * Reads the app's own theme colours so the backdrop matches light and dark mode
 * and any theme override, without knowing how the app defines its tokens.
 */

export type Rgb = readonly [number, number, number];

export interface TidePalette {
  background: Rgb;
  /** The app's brand colour as read from the page. */
  accent: Rgb;
  /** The colour the water is tinted with: the brand colour, nudged toward aqua if it is grey. */
  water: Rgb;
  dark: boolean;
}

const AQUA: Rgb = [56, 164, 204];

let scratch: CanvasRenderingContext2D | null = null;

/** Turn any CSS colour string (hsl, oklch, color(), rgb) into 0-255 sRGB. */
export function cssColorToRgb(css: string, fallback: Rgb): Rgb {
  try {
    scratch ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!scratch) return fallback;
    scratch.clearRect(0, 0, 1, 1);
    scratch.fillStyle = "#000";
    scratch.fillStyle = css;
    scratch.fillRect(0, 0, 1, 1);
    const d = scratch.getImageData(0, 0, 1, 1).data;
    if (d[3] === 0) return fallback;
    return [d[0]!, d[1]!, d[2]!];
  } catch {
    return fallback;
  }
}

export function luminance([r, g, b]: Rgb): number {
  const f = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function mix(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/**
 * Greyish, near-black or near-white brand colours would make muddy water, so lean
 * them toward aqua. How far depends on how little colour (chroma) they carry.
 */
export function waterColour(accent: Rgb): Rgb {
  const chroma = (Math.max(...accent) - Math.min(...accent)) / 255;
  const grey = 1 - Math.min(1, chroma / 0.22);
  return mix(accent, AQUA, 0.9 * grey);
}

/**
 * `pageEl` carries the background colour (a bg-background element) and
 * `accentEl` the brand colour (a bg-primary element, such as the Home button).
 */
export function readPalette(pageEl: Element, accentEl: Element): TidePalette {
  const background = cssColorToRgb(getComputedStyle(pageEl).backgroundColor, [255, 255, 255]);
  const accent = cssColorToRgb(getComputedStyle(accentEl).backgroundColor, [40, 140, 200]);
  return { background, accent, water: waterColour(accent), dark: luminance(background) < 0.25 };
}
