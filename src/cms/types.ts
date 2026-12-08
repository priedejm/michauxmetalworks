export type MediaKind = "image" | "video";

/** A bundled image/video that ships with the site build (can be hidden, never deleted). */
export type StaticItem = { key: string; url: string; kind?: MediaKind; poster?: string };

type SlotBase = {
  /** Admin grouping (usually the page name). */
  group: string;
  label: string;
  /** Shown under the label in the admin, e.g. recommended size. */
  hint?: string;
  /**
   * Content path of this photo's display options ("How it looks on the site").
   * Which choices the admin offers follows the keys stored there (see src/cms/photo.ts).
   */
  settings?: string;
  /** The photo's frame on the site, for the admin preview (a Tailwind aspect class). Omit for natural shape. */
  frame?: string;
  /** Admin text when a multi slot is empty (default: the section is hidden). */
  emptyText?: string;
};

/**
 * Slot types (keep in sync with public/api/_slots.php):
 *   single     - one image; a new upload replaces it
 *   video      - one video; a new upload replaces it
 *   list       - several images (add / delete / hide originals / reorder)
 *   video-list - several videos
 *   gallery    - several images and/or videos, mixed
 *   pool       - files referenced from text records (server only, no SlotDef)
 */
export type SlotDef =
  | (SlotBase & { type: "single"; fallback: string })
  | (SlotBase & { type: "video"; fallback: { webm?: string; mp4?: string } })
  | (SlotBase & { type: "list" | "video-list" | "gallery"; fallback: StaticItem[] });

export type SlotType = SlotDef["type"];
export type MultiSlotDef = Extract<SlotDef, { type: "list" | "video-list" | "gallery" }>;

export function isMultiSlot(def: SlotDef): def is MultiSlotDef {
  return def.type === "list" || def.type === "video-list" || def.type === "gallery";
}

/** What get-site-data.php returns for each slot. */
export type ServerUpload = {
  id: string; // "uploaded_<filename>"
  name: string;
  url: string; // "/uploads/<slot>/<filename>"
  size: number;
  modified: number;
  kind?: MediaKind;
};

export type ServerSlot = {
  uploads: ServerUpload[]; // oldest first
  order: string[];
  hidden: string[];
};

export type SiteDataPayload = {
  success: boolean;
  content: unknown;
  media: Record<string, ServerSlot>;
};

/** One resolved item in a slot (used by both site and admin). */
export type MediaItem = {
  id: string;
  url: string;
  kind: MediaKind;
  poster?: string;
  source: "uploaded" | "static";
  name: string;
  size?: number;
};

/** What the site gets for each item of a multi-item slot. */
export type MediaEntry = { url: string; kind: MediaKind; poster?: string };
