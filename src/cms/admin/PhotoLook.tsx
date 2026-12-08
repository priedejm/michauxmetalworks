import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  COLOR_CHOICES,
  FIT_CHOICES,
  FOCUS_CHOICES,
  SIZE_CHOICES,
  STRIP_CHOICES,
  isBlackAndWhite,
  photoClass,
  photoWidth,
  pickOptions,
  stripHeight,
  toneClass,
  type Choice,
} from "../photo";

type Obj = Record<string, unknown>;

export type PhotoLookProps = {
  /** The option object: a `photos.*` entry, or a text record holding `photo` + options. */
  value: Obj;
  /** The same object as last saved (for the "Unsaved" note). */
  saved?: unknown;
  onChange: (next: Obj) => void;
  /** Photo shown in the preview. */
  url: string;
  /** The photo's frame on the site (Tailwind aspect class). Omit = natural shape. */
  frame?: string;
  /** "strip" = a full-width photo whose size is its height. */
  layout?: "strip";
  /** Original focus when blank (e.g. "bottom"). */
  focusFallback?: string;
  /** One setting for every photo in a gallery. */
  gallery?: boolean;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Preview heights (out of the tallest choice) for photos shown at their natural shape. */
const PORTRAIT_PREVIEW: Record<string, string> = { small: "58%", medium: "67%", large: "83%", full: "100%" };

function Segmented({ label, choices, value, onChange }: { label: string; choices: Choice[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-navy/70">{label}</p>
      <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-lg border border-navy/15 bg-white p-0.5">
        {choices.map((c) => {
          const on = c.value === value;
          return (
            <button
              key={c.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(c.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                on ? "bg-[color:var(--cms-accent)] text-white" : "text-navy/70 hover:bg-navy/5",
              )}
            >
              {c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** "How it looks on the site": colour, size, fit, focus and description for one photo (or a whole gallery). */
export function PhotoLook({ value, saved, onChange, url, frame, layout, focusFallback = "middle", gallery }: PhotoLookProps) {
  const has = (k: string) => k in value;
  const set = (patch: Obj) => onChange({ ...value, ...patch });
  const natural = !frame;
  const hasSize = has("size");
  const sizeChoices = layout === "strip" ? STRIP_CHOICES : SIZE_CHOICES;
  const sizeFallback = layout === "strip" ? "medium" : natural ? "large" : "full";
  const size = (typeof value.size === "string" && value.size) || sizeFallback;
  const whole = value.showWholePhoto === true;
  const focus = (typeof value.focus === "string" && value.focus) || focusFallback;
  const bw = isBlackAndWhite(value);
  const unsaved = saved !== undefined && !same(pickOptions(value), pickOptions(saved));
  const look = { ...value, focus } as Obj;

  let preview;
  if (!url) preview = <div className="flex h-24 items-center justify-center text-xs text-navy/40">No photo</div>;
  else if (natural && hasSize)
    preview = (
      <div className="flex h-32 items-end justify-center">
        <img src={url} alt="" style={{ height: PORTRAIT_PREVIEW[size] ?? "83%" }} className={cn("w-auto object-contain", toneClass(value))} />
      </div>
    );
  else if (natural) preview = <img src={url} alt="" className={cn("mx-auto max-h-16 w-auto", toneClass(value))} />;
  else if (layout === "strip")
    preview = (
      <div className="origin-top scale-[0.4] -mb-[60%] w-[250%]">
        <img src={url} alt="" className={photoClass(look, cn("w-full", stripHeight(size)))} />
      </div>
    );
  else
    preview = (
      <div className={cn("mx-auto overflow-hidden rounded", hasSize ? photoWidth(size) : "w-full", frame)}>
        <img src={url} alt="" className={photoClass(look, "h-full w-full")} />
      </div>
    );

  return (
    <div className="mt-4 rounded-xl border border-navy/10 bg-[#f7f8fa] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-navy">How {gallery ? "these photos look" : "it looks"} on the site</p>
        {unsaved ? (
          <span className="rounded-full bg-[color:var(--cms-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[color:var(--cms-accent)]">
            Unsaved - press Save changes to publish
          </span>
        ) : (
          <span className="text-xs text-navy/45">Changes here need Save changes to go live</span>
        )}
      </div>
      {gallery && <p className="mt-1 text-xs text-navy/55">Applies to every photo and video in this gallery.</p>}

      <div className="mt-4 flex flex-col gap-5 sm:flex-row">
        <div className="min-w-0 flex-1 space-y-4">
          {(has("color") || has("blackAndWhite")) && (
            <Segmented
              label="Color"
              choices={COLOR_CHOICES}
              value={bw ? "bw" : "color"}
              onChange={(v) => set(has("color") ? { color: v } : { blackAndWhite: v === "bw" })}
            />
          )}
          {hasSize && (
            <Segmented label={layout === "strip" ? "Height" : "Size"} choices={sizeChoices} value={size} onChange={(v) => set({ size: v })} />
          )}
          {has("showWholePhoto") && (
            <Segmented
              label="Fit"
              choices={FIT_CHOICES}
              value={whole ? "contain" : "cover"}
              onChange={(v) => set({ showWholePhoto: v === "contain" })}
            />
          )}
          {has("focus") && !whole && (
            <Segmented label="Keep in view" choices={FOCUS_CHOICES} value={focus} onChange={(v) => set({ focus: v })} />
          )}
          {has("alt") && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-navy/70">Description</p>
              <Input
                value={typeof value.alt === "string" ? value.alt : ""}
                onChange={(e) => set({ alt: e.target.value })}
                placeholder="Leave blank for the automatic description"
                className="bg-white"
              />
              <p className="text-xs text-navy/50">What the photo shows, in a few words. Read aloud to blind visitors and used by Google.</p>
            </div>
          )}
        </div>
        <div className="w-full shrink-0 sm:w-44">
          <p className="mb-1.5 text-xs font-medium text-navy/70">Preview</p>
          <div className="overflow-hidden rounded-lg border border-dashed border-navy/20 bg-white p-2">{preview}</div>
        </div>
      </div>
    </div>
  );
}
