import React from "react";
import QuickTemplateStrip from "./QuickTemplateStrip.jsx";

/** Desktop panel wrapper around the shared template strip. */
export default function TemplateStrip({
    templates, totalCount, search, onSearch, bg, onPickTemplate, onOpenPicker,
}) {
    const q = search.trim().toLowerCase();
    const tplList = templates.filter((t) => !q || t.name.toLowerCase().includes(q) || t.tags.some((x) => x.includes(q)));

    return (
        <div className="strip-wrap">
            <div className="strip-head">
                <span className="lbl">Meme templates <span className="count">{tplList.length}/{totalCount}</span></span>
                <input
                    type="text"
                    className="strip-search"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search…"
                    autoComplete="off"
                    aria-label="Search templates"
                />
            </div>
            <button className="template-picker-trigger" type="button" onClick={onOpenPicker}>
                See all templates <span aria-hidden="true">→</span>
            </button>
            <QuickTemplateStrip
                templates={tplList}
                bg={bg}
                onPickTemplate={onPickTemplate}
                onOpenPicker={onOpenPicker}
            />
            {!tplList.length && <div className="empty">No match. Try neon, manga or shadow.</div>}
        </div>
    );
}
