import React from "react";
import { X } from "lucide-react";

/** Numbered text-layer chips (1, 2, 3 …) with a per-layer remove button, reused in desktop and mobile editors. */
export default function LayerChips({ layers, selectedId, onSelect, onRemove, compact = false }) {
    return (
        <div className={compact ? "flex gap-1.5 overflow-x-auto pb-0.5" : "layers"}>
            {layers.map((l, i) => (
                <div key={l.id} className="relative shrink-0">
                    <button
                        type="button"
                        className={(compact ? "layer-chip !max-w-[130px] !py-1 !pl-2 !pr-7" : "layer-chip !pr-7")}
                        aria-pressed={l.id === selectedId}
                        onClick={() => onSelect(l.id)}
                    >
                        <b>{i + 1}</b>
                        <span>{(l.text || "(empty)").replace(/\n/g, " ")}</span>
                    </button>
                    <button
                        type="button"
                        className="absolute right-1 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded-md text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                        aria-label={`Remove text layer ${i + 1}`}
                        title="Remove text"
                        onClick={(e) => { e.stopPropagation(); onRemove(l.id); }}
                    >
                        <X size={12} strokeWidth={2.2} aria-hidden="true" />
                    </button>
                </div>
            ))}
        </div>
    );
}
