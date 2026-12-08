/**
 * Per-photo display options ("How it looks on the site").
 *
 * Options are plain content (see src/content/defaults.ts), either
 *   - a `photos` section on a page, linked from a media slot by `settings`
 *     (e.g. MEDIA_SLOTS["home-drone"].settings = "home.photos.drone"), or
 *   - extra keys next to a `photo` field inside a text record (team member,
 *     before/after picture).
 *
 * Every option is optional, and a blank value ("" / false) always means "the
 * look the site had before options existed". That matters because list items
 * saved before a key existed load that key as blank (see merge.ts).
 *
 * Tailwind only generates classes it can find written out in the source, so
 * every class name below is spelled in full - never build them from pieces.
 */
import { cn } from "@/lib/utils";

export type PhotoOptions = {
  /** "color" | "bw". Read alongside `blackAndWhite` (either may be stored). */
  color?: string;
  blackAndWhite?: boolean;
  /** Width inside its space ("small" | "medium" | "large" | "full"), or height for strips. */
  size?: string;
  showWholePhoto?: boolean;
  /** "middle" | "top" | "bottom" - which part stays in view when cropped. */
  focus?: string;
  /** Description for screen readers / search engines. Blank = automatic. */
  alt?: string;
};

/** Every key a photo panel handles (hidden from the plain text editor). */
export const PHOTO_OPTION_KEYS = ["color", "blackAndWhite", "size", "showWholePhoto", "focus", "alt"] as const;

export type Choice = { value: string; label: string };

export const SIZE_CHOICES: Choice[] = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
  { value: "full", label: "Full size" },
];

/** For a photo that runs the full width of the page, size means height. */
export const STRIP_CHOICES: Choice[] = [
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "tall", label: "Tall" },
  { value: "xtall", label: "Very tall" },
];

export const FOCUS_CHOICES: Choice[] = [
  { value: "middle", label: "Middle" },
  { value: "top", label: "Top" },
  { value: "bottom", label: "Bottom" },
];

export const COLOR_CHOICES: Choice[] = [
  { value: "color", label: "Color" },
  { value: "bw", label: "Black & white" },
];

export const FIT_CHOICES: Choice[] = [
  { value: "cover", label: "Fill the frame (cropped)" },
  { value: "contain", label: "Show whole photo" },
];

/** Width of the photo's frame inside its space (centred with mx-auto). Blank = `fallback`. */
export function photoWidth(size: string | undefined, fallback = "full"): string {
  switch (size || fallback) {
    case "small":
      return "w-3/5 sm:w-1/2";
    case "medium":
      return "w-4/5 sm:w-2/3";
    case "large":
      return "w-11/12 sm:w-5/6";
    default:
      return "w-full";
  }
}

/** Height of a full-width strip photo. Blank = `fallback`. */
export function stripHeight(size: string | undefined, fallback = "medium"): string {
  switch (size || fallback) {
    case "short":
      return "h-48 sm:h-64";
    case "tall":
      return "h-80 sm:h-[28rem]";
    case "xtall":
      return "h-96 sm:h-[36rem]";
    default:
      return "h-64 sm:h-80";
  }
}

/** Height of a photo shown at its natural shape (team portraits). Blank = `fallback`. */
export function portraitHeight(size: string | undefined, fallback = "large"): string {
  switch (size || fallback) {
    case "small":
      return "h-56";
    case "medium":
      return "h-64";
    case "full":
      return "h-96";
    default:
      return "h-80";
  }
}

/** object-position for a cropped photo. "middle" adds nothing (the browser default). */
export function focusClass(focus: string | undefined, fallback = "middle"): string {
  switch (focus || fallback) {
    case "top":
      return "object-top";
    case "bottom":
      return "object-bottom";
    default:
      return "";
  }
}

export function isBlackAndWhite(o: PhotoOptions | undefined | null): boolean {
  if (!o) return false;
  if (typeof o.color === "string" && o.color) return o.color === "bw";
  return o.blackAndWhite === true;
}

export function toneClass(o: PhotoOptions | undefined | null): string {
  return isBlackAndWhite(o) ? "grayscale" : "";
}

/**
 * Classes for the <img> itself: fit + focus + tone, then `extra` (the photo's
 * own layout classes, without any object-* fit class).
 * `focusFallback` is the photo's original focus (e.g. "bottom" for a photo that
 * always showed its lower part).
 */
export function photoClass(o: PhotoOptions | undefined | null, extra?: string, focusFallback = "middle"): string {
  const whole = o?.showWholePhoto === true;
  return cn(extra, whole ? "object-contain bg-muted" : cn("object-cover", focusClass(o?.focus, focusFallback)), toneClass(o));
}

/** The description to use: the client's own, else the automatic one. */
export function photoAlt(o: PhotoOptions | undefined | null, automatic: string): string {
  const a = typeof o?.alt === "string" ? o.alt.trim() : "";
  return a || automatic;
}

/* ------------------------------------------------------------ admin helpers */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** A text record whose photo has options next to it: `{ photo, blackAndWhite, ... }`. */
export function isPhotoRecord(v: unknown): v is Obj {
  return isObj(v) && typeof v.photo === "string" && PHOTO_OPTION_KEYS.some((k) => k in v);
}

/** Reads "home.photos.drone" from the content. */
export function getAt(root: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), root);
}

/** Immutable set of "home.photos.drone" in the content. */
export function setAt<T extends Obj>(root: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  if (!rest.length) return { ...root, [head]: value };
  const child = isObj(root[head]) ? (root[head] as Obj) : {};
  return { ...root, [head]: setAt(child, rest.join("."), value) };
}

/** Only the option keys of a record (for "unsaved" comparisons). */
export function pickOptions(v: unknown): Obj {
  if (!isObj(v)) return {};
  const out: Obj = {};
  for (const k of PHOTO_OPTION_KEYS) if (k in v) out[k] = v[k];
  return out;
}

/**
 * The content without anything a photo panel handles: the `photos` section of
 * a page, option keys inside photo records, and any extra `hidden` paths
 * ("home.drone.imageAlt"; list indexes written as "[]"). Used so the text
 * editor neither shows nor compares those keys.
 * `path` is the dotted path of `v` ("home", "home.drone", "team.members.items[]").
 */
export function withoutPhotoKeys(v: unknown, path: string, hidden: readonly string[] = []): unknown {
  if (Array.isArray(v)) return v.map((x) => withoutPhotoKeys(x, `${path}[]`, hidden));
  if (!isObj(v)) return v;
  const depth = path ? path.split(".").length : 0;
  const record = isPhotoRecord(v);
  const out: Obj = {};
  for (const k of Object.keys(v)) {
    const p = path ? `${path}.${k}` : k;
    if (isHiddenKey(k, p, depth, record, hidden)) continue;
    out[k] = withoutPhotoKeys(v[k], p, hidden);
  }
  return out;
}

/** Should the text editor skip key `k` (at dotted path `p`) of an object at `depth` (page = 1)? */
export function isHiddenKey(k: string, p: string, depth: number, inPhotoRecord: boolean, hidden: readonly string[] = []): boolean {
  if (depth === 1 && k === "photos") return true;
  if (inPhotoRecord && (PHOTO_OPTION_KEYS as readonly string[]).includes(k)) return true;
  return hidden.includes(p);
}
