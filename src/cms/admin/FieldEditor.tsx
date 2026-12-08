import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { toast } from "sonner";
import { Film, ImagePlus, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { blankOf, isPlainObject } from "../merge";
import { api } from "../api";
import { optimizeImage } from "./optimizeImage";
import { canOptimizeVideo, optimizeVideo } from "./optimizeVideo";
import { ReorderBar, ReorderHelp, useClickReorder } from "./reorder";
import { fieldHint, fieldLabel, isLong, itemNoun, normPath, type LabelConfig, type Path } from "../labels-core";
import { isHiddenKey, isPhotoRecord } from "../photo";
import { PhotoLook } from "./PhotoLook";

export type EditorCtx = {
  cfg: LabelConfig;
  resolveImage: (value: string) => string;
  /** The last saved value at a content path (for the photo panel's "Unsaved" note). */
  saved?: (path: Path) => unknown;
};

type Props = {
  path: Path;
  value: unknown;
  /** The bundled default at this position (used for "restore" + new list items). */
  def: unknown;
  onChange: (v: unknown) => void;
  ctx: EditorCtx;
};

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const VIDEO_ACCEPT = "video/mp4,video/webm,video/quicktime";
const MAX_IMAGE_MB = 15;
const MAX_VIDEO_MB = 150;

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-navy">{label}</label>
      {children}
      {hint && <p className="text-xs text-navy/55">{hint}</p>}
    </div>
  );
}

export function FieldEditor({ path, value, def, onChange, ctx }: Props) {
  const key = String(path[path.length - 1]);
  const label = fieldLabel(ctx.cfg, path);
  const hint = fieldHint(ctx.cfg, path, def);

  if (key === "photo" && typeof value === "string") {
    return (
      <Field label={label} hint={hint}>
        <ImageField value={value} def={typeof def === "string" ? def : ""} onChange={onChange} ctx={ctx} />
      </Field>
    );
  }

  if ((key === "video" || /Video$/.test(key)) && typeof value === "string") {
    return (
      <Field label={label} hint={hint}>
        <VideoField value={value} def={typeof def === "string" ? def : ""} onChange={onChange} ctx={ctx} />
      </Field>
    );
  }

  if (key === "photos" && Array.isArray(value) && value.every((v) => typeof v === "string")) {
    return (
      <Field label={label} hint={hint}>
        <PhotoListField value={value as string[]} onChange={onChange} ctx={ctx} />
      </Field>
    );
  }

  if (typeof value === "string") {
    const long = isLong(ctx.cfg, path, def, value);
    const changed = typeof def === "string" && def !== "" && def !== value;
    return (
      <Field label={label} hint={hint}>
        <div className="flex items-start gap-2">
          {long ? (
            <Textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              rows={Math.min(14, Math.max(3, Math.ceil(value.length / 85) + (value.match(/\n/g)?.length ?? 0)))}
              className="bg-white"
            />
          ) : (
            <Input value={value} onChange={(e) => onChange(e.target.value)} className="bg-white" />
          )}
          {changed && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Put back the original text"
              onClick={() => onChange(def)}
              className="shrink-0 text-navy/50 hover:text-navy"
            >
              <RotateCcw className="size-4" />
            </Button>
          )}
        </div>
      </Field>
    );
  }

  if (typeof value === "boolean") {
    return (
      <div className="flex items-center gap-3">
        <Switch checked={value} onCheckedChange={(v) => onChange(v)} />
        <span className="text-sm text-navy">{label}</span>
        {hint && <span className="text-xs text-navy/55">{hint}</span>}
      </div>
    );
  }

  if (typeof value === "number") {
    return (
      <Field label={label} hint={hint}>
        <Input type="number" value={value} onChange={(e) => onChange(Number(e.target.value) || 0)} className="bg-white" />
      </Field>
    );
  }

  if (Array.isArray(value)) {
    return (
      <Field label={label} hint={hint}>
        <ListEditor path={path} value={value} def={def} onChange={onChange} ctx={ctx} />
      </Field>
    );
  }

  if (isPlainObject(value)) {
    const d = isPlainObject(def) ? def : {};
    return (
      <fieldset className="space-y-5 rounded-xl border border-navy/10 bg-[#f7f8fa] p-4">
        <legend className="px-1 text-xs font-semibold uppercase tracking-[0.14em] text-navy/60">{label}</legend>
        <ObjectFields path={path} value={value} def={d} onChange={onChange} ctx={ctx} />
      </fieldset>
    );
  }

  return null;
}

export function ObjectFields({
  path,
  value,
  def,
  onChange,
  ctx,
}: {
  path: Path;
  value: Record<string, unknown>;
  def: Record<string, unknown>;
  onChange: (v: unknown) => void;
  ctx: EditorCtx;
}) {
  // A record holding a photo plus its display options ({ photo, blackAndWhite, ... }):
  // the options are edited in the photo panel, not as plain fields.
  const record = isPhotoRecord(value);
  const base = normPath(path);
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {Object.keys(value)
        .filter((k) => !isHiddenKey(k, base ? `${base}.${k}` : k, path.length, record, ctx.cfg.hidden))
        .map((k) => {
          const v = value[k];
          // Short one-line fields sit side by side; everything else takes the full width.
          const media = k === "photo" || k === "video" || /Video$/.test(k);
          const half = typeof v === "number" || (typeof v === "string" && !media && !isLong(ctx.cfg, [...path, k], def[k], v));
          const url = record && k === "photo" && typeof v === "string" ? ctx.resolveImage(v) : "";
          return (
            <div key={k} className={half ? "min-w-0" : "min-w-0 md:col-span-2"}>
              <FieldEditor path={[...path, k]} value={v} def={def[k]} onChange={(nv) => onChange({ ...value, [k]: nv })} ctx={ctx} />
              {url && (
                <PhotoLook
                  value={value}
                  saved={ctx.saved?.(path)}
                  onChange={(next) => onChange(next)}
                  url={url}
                  frame={ctx.cfg.photoFrames?.[base]}
                />
              )}
            </div>
          );
        })}
    </div>
  );
}

function preview(item: unknown): string {
  if (typeof item === "string") return item;
  if (!isPlainObject(item)) return "";
  for (const k of ["name", "title", "label", "first", "q", "quote", "d", "category", "service", "k"]) {
    const v = item[k];
    if (typeof v === "string" && v.trim()) return v.replace(/\*/g, "");
  }
  return "";
}

function ListEditor({ path, value, def, onChange, ctx }: Props & { value: unknown[] }) {
  const defArr = Array.isArray(def) ? def : [];
  const tpl = defArr[0] ?? (value[0] !== undefined ? blankOf(value[0]) : "");
  const noun = itemNoun(ctx.cfg, path);
  const simple = typeof tpl !== "object" || tpl === null;
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  // Click-to-select, click-to-place. Items here have no ids, so a position ("0", "1", ...)
  // is the id; the selection is cleared whenever the list is added to or removed from.
  const reorder = useClickReorder({
    ids: value.map((_, k) => String(k)),
    onReorder: (nextIds) => {
      const next = nextIds.map((k) => value[Number(k)]);
      if (openIdx !== null) setOpenIdx(nextIds.indexOf(String(openIdx)));
      onChange(next);
    },
  });
  const remove = (i: number) => {
    if (!simple && !window.confirm(`Remove this ${noun.toLowerCase()}? (Nothing is final until you press Save.)`)) return;
    reorder.cancel();
    onChange(value.filter((_, k) => k !== i));
    setOpenIdx(null);
  };
  const add = () => {
    reorder.cancel();
    onChange([...value, blankOf(tpl)]);
    setOpenIdx(value.length);
  };
  const itemDef = (i: number) => (i < defArr.length ? defArr[i] : blankOf(tpl));

  const rowStyle = (i: number) => {
    const selected = reorder.selectedId === String(i);
    const target = reorder.selecting && !selected;
    return selected ? "ring-4 ring-blue-500 bg-blue-50" : target ? "ring-2 ring-green-400" : "";
  };

  const controls = (i: number) => {
    const selected = reorder.selectedId === String(i);
    const target = reorder.selecting && !selected;
    return (
      <div className="flex shrink-0 items-center">
        {value.length > 1 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            title={selected ? "Cancel (Esc)" : target ? "Move the selected item here" : "Move this item"}
            className={selected ? "text-blue-600" : target ? "text-green-700" : undefined}
            onClick={(e) => (e.preventDefault(), reorder.click(String(i)))}
          >
            {selected ? "Selected" : target ? "Place here" : "Move"}
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          title="Remove"
          className="text-red-600 hover:text-red-700"
          onClick={(e) => (e.preventDefault(), remove(i))}
        >
          {simple ? <X className="size-4" /> : <Trash2 className="size-4" />}
        </Button>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {value.length > 1 && (
        <ReorderBar
          selecting={reorder.selecting}
          count={value.length}
          noun="items"
          saving={false}
          mode={reorder.mode}
          setMode={reorder.setMode}
          onCancel={reorder.cancel}
        />
      )}
      {value.map((item, i) =>
        simple ? (
          <div key={i} className={`flex items-center gap-1 rounded-lg ${rowStyle(i)}`}>
            {typeof item === "string" && (item.length > 90 ? (
              <Textarea value={item} rows={3} onChange={(e) => onChange(value.map((v, k) => (k === i ? e.target.value : v)))} className="bg-white" />
            ) : (
              <Input value={item} onChange={(e) => onChange(value.map((v, k) => (k === i ? e.target.value : v)))} className="bg-white" />
            ))}
            {controls(i)}
          </div>
        ) : (
          <div key={i} className={`rounded-xl border border-navy/15 bg-white ${rowStyle(i)}`}>
            <div className="flex items-center gap-2 pl-4">
              <button
                type="button"
                className="flex min-w-0 flex-1 items-center gap-2 py-3 text-left text-sm"
                onClick={() => (reorder.selecting ? reorder.click(String(i)) : setOpenIdx(openIdx === i ? null : i))}
              >
                <span className="shrink-0 font-medium text-navy">
                  {noun} {i + 1}
                </span>
                <span className="truncate text-navy/55">{preview(item)}</span>
                <span className="ml-auto shrink-0 text-xs font-medium text-[color:var(--cms-accent)]">{openIdx === i ? "Close" : "Edit"}</span>
              </button>
              {controls(i)}
            </div>
            {openIdx === i && isPlainObject(item) && (
              <div className="border-t border-navy/10 p-4">
                <ObjectFields
                  path={[...path, i]}
                  value={item}
                  def={isPlainObject(itemDef(i)) ? (itemDef(i) as Record<string, unknown>) : {}}
                  onChange={(v) => onChange(value.map((x, k) => (k === i ? v : x)))}
                  ctx={ctx}
                />
              </div>
            )}
          </div>
        ),
      )}
      <Button type="button" variant="outline" size="sm" onClick={add} className="mt-1">
        <Plus className="size-4" /> Add {simple ? "line" : noun.toLowerCase()}
      </Button>
      {value.length > 1 && <ReorderHelp saveNote="Press Save to publish the new order." />}
    </div>
  );
}

function ImageField({
  value,
  def,
  onChange,
  ctx,
}: {
  value: string;
  def: string;
  onChange: (v: unknown) => void;
  ctx: EditorCtx;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const url = ctx.resolveImage(value);
  // Uploads are slow: by the time one finishes, another photo field (e.g. "after")
  // may have changed. Always apply the result through the latest onChange, whose
  // parents spread the current content - not the content from when the upload began.
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setProgress(0);
    try {
      // Shrink phone photos first (size + Safari memory), then check the limit.
      const small = await optimizeImage(file);
      if (small.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`That photo is over ${MAX_IMAGE_MB}MB. Please use a smaller version.`);
      const r = await api.upload("content", [small], setProgress);
      const up = r.files?.[0];
      if (!up) throw new Error(r.errors?.[0] ?? "Upload failed.");
      // flushSync re-renders right away so a second upload finishing in the next
      // moment sees this photo too.
      flushSync(() => onChangeRef.current(up.url));
      toast.success("Photo uploaded. Press Save to publish it.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="size-24 shrink-0 overflow-hidden rounded-lg border border-navy/15 bg-[#f3f5f8]">
        {url ? <img src={url} alt="" className="size-full object-cover" /> : <div className="flex size-full items-center justify-center text-xs text-navy/40">No photo</div>}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
          <ImagePlus className="size-4" />
          {progress !== null ? `Uploading ${Math.round(progress * 100)}%` : url ? "Replace photo" : "Upload photo"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
        {def && def !== value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(def)}>
            <RotateCcw className="size-4" /> Original
          </Button>
        )}
      </div>
    </div>
  );
}

function VideoField({
  value,
  def,
  onChange,
  ctx,
}: {
  value: string;
  def: string;
  onChange: (v: unknown) => void;
  ctx: EditorCtx;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [stage, setStage] = useState("Uploading");
  const url = ctx.resolveImage(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setProgress(0);
    try {
      let f = file;
      if (canOptimizeVideo()) {
        setStage("Optimizing video");
        f = await optimizeVideo(file, setProgress);
      }
      if (f.size > MAX_VIDEO_MB * 1024 * 1024) throw new Error(`That video is over ${MAX_VIDEO_MB}MB. Trim or compress it and try again.`);
      setStage("Uploading");
      setProgress(0);
      const r = await api.upload("content", [f], setProgress);
      const up = r.files?.[0];
      if (!up) throw new Error(r.errors?.[0] ?? "Upload failed.");
      flushSync(() => onChangeRef.current(up.url));
      toast.success("Video uploaded. Press Save to publish it.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-4">
      <div className="h-24 w-36 shrink-0 overflow-hidden rounded-lg border border-navy/15 bg-[#f3f5f8]">
        {url ? (
          <video src={url} className="size-full object-cover" playsInline preload="metadata" muted />
        ) : (
          <div className="flex size-full items-center justify-center text-xs text-navy/40">No video</div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={input} type="file" accept={VIDEO_ACCEPT} className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <Button type="button" variant="outline" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
          <Film className="size-4" />
          {progress !== null ? `${stage} ${Math.round(progress * 100)}%` : "Upload video"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
            Remove
          </Button>
        )}
        {def && def !== value && (
          <Button type="button" variant="ghost" size="sm" onClick={() => onChange(def)}>
            <RotateCcw className="size-4" /> Original
          </Button>
        )}
      </div>
      <p className="hidden text-xs text-navy/55 lg:block">MP4 (H.264), 1080p, under 150MB — compress long drone clips first</p>
    </div>
  );
}

/** A record's own photo list (e.g. a project's slideshow): add, remove, reorder. */
function PhotoListField({ value, onChange, ctx }: { value: string[]; onChange: (v: unknown) => void; ctx: EditorCtx }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const reorder = useClickReorder({
    ids: value.map((_, k) => String(k)),
    onReorder: (nextIds) => onChange(nextIds.map((k) => value[Number(k)])),
  });

  const pick = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    reorder.cancel();
    setProgress(0);
    try {
      for (let i = 0; i < files.length; i++) {
        const small = await optimizeImage(files[i]);
        if (small.size > MAX_IMAGE_MB * 1024 * 1024) throw new Error(`${files[i].name} is over ${MAX_IMAGE_MB}MB. Please use a smaller version.`);
        const r = await api.upload("content", [small], (p) => setProgress((i + p) / files.length));
        const up = r.files?.[0];
        if (!up) throw new Error(r.errors?.[0] ?? "Upload failed.");
        flushSync(() => onChangeRef.current([...valueRef.current, up.url]));
      }
      toast.success(files.length > 1 ? "Photos uploaded. Press Save to publish them." : "Photo uploaded. Press Save to publish it.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProgress(null);
      if (input.current) input.current.value = "";
    }
  };

  const remove = (i: number) => {
    reorder.cancel();
    onChange(value.filter((_, k) => k !== i));
  };

  return (
    <div className="space-y-2">
      {value.length > 1 && (
        <ReorderBar
          selecting={reorder.selecting}
          count={value.length}
          noun="photos"
          saving={false}
          mode={reorder.mode}
          setMode={reorder.setMode}
          onCancel={reorder.cancel}
        />
      )}
      {value.length === 0 ? (
        <p className="rounded-lg border border-dashed border-navy/20 p-4 text-sm text-navy/55">No photos yet.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {value.map((v, i) => {
            const selected = reorder.selectedId === String(i);
            const target = reorder.selecting && !selected;
            const url = ctx.resolveImage(v);
            return (
              <div
                key={`${i}-${v}`}
                className={`relative overflow-hidden rounded-lg border border-navy/15 bg-[#f3f5f8] ${selected ? "ring-4 ring-blue-500" : target ? "ring-2 ring-green-400" : ""}`}
              >
                <button
                  type="button"
                  className="block aspect-square w-full"
                  title={selected ? "Cancel (Esc)" : target ? "Move the selected photo here" : "Move this photo"}
                  onClick={() => value.length > 1 && reorder.click(String(i))}
                >
                  {url ? <img src={url} alt="" className="size-full object-cover" /> : <span className="text-xs text-navy/40">Missing</span>}
                </button>
                <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 text-[11px] font-medium text-white">{i + 1}</span>
                <button
                  type="button"
                  title="Remove"
                  className="absolute right-1 top-1 rounded bg-white/90 p-0.5 text-red-600 hover:bg-white"
                  onClick={() => remove(i)}
                >
                  <X className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
      <input ref={input} type="file" multiple accept={IMAGE_ACCEPT} className="hidden" onChange={(e) => pick(e.target.files)} />
      <Button type="button" variant="outline" size="sm" disabled={progress !== null} onClick={() => input.current?.click()}>
        <ImagePlus className="size-4" />
        {progress !== null ? `Uploading ${Math.round(progress * 100)}%` : "Add photos"}
      </Button>
      {value.length > 1 && <ReorderHelp saveNote="Press Save to publish the new order." />}
    </div>
  );
}