import React from "react";

/** Numbered text-layer chips (1, 2, 3 …), reused in desktop and mobile editors. */
export default function LayerChips({ layers, selectedId, onSelect, compact = false }) {
    return (
        <div className={compact ? "flex gap-1.5 overflow-x-auto pb-0.5" : "layers"}>
            {layers.map((l, i) => (
                <button
                    key={l.id}
                    type="button"
                    className={compact ? "layer-chip !max-w-[130px] !px-2 !py-1" : "layer-chip"}
                    aria-pressed={l.id === selectedId}
                    onClick={() => onSelect(l.id)}
                >
                    <b>{i + 1}</b>
                    <span>{(l.text || "(empty)").replace(/\n/g, " ")}</span>
                </button>
            ))}
        </div>
    );
}
