import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Loader2, X } from "lucide-react";

// Click-to-select, click-to-place reordering (replaces the up/down/left/right
// arrows). Used by the photo/video galleries (MediaManager) and the text lists
// (FieldEditor).

export type MoveMode = "swap" | "insert";

/** Insert mode is the better default once a list gets long. */
export const INSERT_RECOMMENDED_AT = 30;

/**
 * Returns the ids in their new order.
 * - swap:   the two items trade places.
 * - insert: `fromId` is removed and inserted at the target's index, shifting
 *           everything in between.
 */
export function moveItem(
  ids: string[],
  fromId: string,
  toId: string,
  mode: MoveMode = "swap",
): string[] {
  const from = ids.indexOf(fromId);
  const to = ids.indexOf(toId);
  if (from < 0 || to < 0 || from === to) return ids;
  const next = [...ids];
  if (mode === "swap") {
    [next[from], next[to]] = [next[to], next[from]];
  } else {
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
  }
  return next;
}

/** Moves one id to the very start or end. */
export function moveToEdge(ids: string[], id: string, edge: "top" | "bottom"): string[] {
  if (!ids.includes(id)) return ids;
  const rest = ids.filter((x) => x !== id);
  return edge === "top" ? [id, ...rest] : [...rest, id];
}

type Options = {
  /** Ids in display order. Only these can be selected or targeted. */
  ids: string[];
  /** Called with the new order after a move. */
  onReorder: (nextIds: string[]) => void;
  /** Ignore clicks (e.g. while saving). */
  disabled?: boolean;
};

export function useClickReorder({ ids, onReorder, disabled }: Options) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<MoveMode>(
    ids.length >= INSERT_RECOMMENDED_AT ? "insert" : "swap",
  );

  // Drop the selection if the selected item goes away (deleted, hidden, list changed).
  useEffect(() => {
    if (selectedId !== null && !ids.includes(selectedId)) setSelectedId(null);
  }, [ids, selectedId]);

  useEffect(() => {
    if (selectedId === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const cancel = useCallback(() => setSelectedId(null), []);

  /** Call from an item's onClick. */
  const click = useCallback(
    (id: string) => {
      if (disabled) return;
      if (selectedId === null) setSelectedId(id);
      else if (selectedId === id) setSelectedId(null);
      else {
        const next = moveItem(ids, selectedId, id, mode);
        setSelectedId(null);
        onReorder(next);
      }
    },
    [disabled, selectedId, ids, mode, onReorder],
  );

  const toEdge = useCallback(
    (edge: "top" | "bottom") => {
      if (selectedId === null || disabled) return;
      const next = moveToEdge(ids, selectedId, edge);
      setSelectedId(null);
      onReorder(next);
    },
    [selectedId, disabled, ids, onReorder],
  );

  return { selectedId, selecting: selectedId !== null, mode, setMode, click, cancel, toEdge };
}

/** The status bar above a reorderable list: hint when idle, banner while an item is selected. */
export function ReorderBar({
  selecting,
  count,
  noun,
  saving,
  mode,
  setMode,
  onCancel,
  stickyTop = "top-14",
}: {
  selecting: boolean;
  count: number;
  noun: string;
  saving: boolean;
  mode: MoveMode;
  setMode: (m: MoveMode) => void;
  onCancel: () => void;
  /** Tailwind `top-*` class; the admin header is 56px tall. */
  stickyTop?: string;
}) {
  return (
    <div
      className={`sticky ${stickyTop} z-20 -mx-1 mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/95 px-1 py-2 backdrop-blur`}
    >
      {selecting ? (
        <div className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700">
          Item selected — click another to place it
          <button
            type="button"
            onClick={onCancel}
            title="Cancel (Esc)"
            aria-label="Cancel (Esc)"
            className="rounded p-0.5 hover:bg-blue-100"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <p className="text-sm text-navy/60">
          {count} {noun} • Click any item to start reordering
        </p>
      )}
      <div className="flex items-center gap-3">
        {saving && (
          <span className="flex items-center gap-1 text-xs text-navy/60">
            <Loader2 className="size-3.5 animate-spin" /> Saving...
          </span>
        )}
        <div className="inline-flex overflow-hidden rounded-md border border-navy/15 text-xs">
          {(["swap", "insert"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              className={`px-2.5 py-1 capitalize ${mode === m ? "bg-navy text-white" : "hover:bg-navy/5"}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ReorderHelp({ saveNote }: { saveNote: ReactNode }) {
  return (
    <div className="mt-3 rounded-lg border border-navy/10 bg-[#f7f8fa] p-3 text-xs text-navy/65">
      <p className="font-semibold text-navy">How to reorder</p>
      <ol className="mt-1 list-decimal space-y-0.5 pl-4">
        <li>Click an item to select it (blue).</li>
        <li>
          Click another item to move the selected one there (green outlines show where it can go).
        </li>
        <li>Click the selected item again, or press Esc, to cancel.</li>
        <li>
          <strong>Swap</strong> trades the two positions. <strong>Insert</strong> moves the item and
          shifts the rest (better for long lists).
        </li>
        <li>{saveNote}</li>
      </ol>
    </div>
  );
}
