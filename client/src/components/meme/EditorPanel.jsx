import React from "react";
import { Type, Palette, Image as ImageIcon } from "lucide-react";
import TemplateStrip from "./TemplateStrip.jsx";
import TextTabPane from "./TextTabPane.jsx";
import StyleTabPane from "./StyleTabPane.jsx";
import ImageTabPane from "./ImageTabPane.jsx";

const TABS = [
    ["text", "Text", Type],
    ["style", "Style", Palette],
    ["image", "Image", ImageIcon],
];

export default function EditorPanel({
    tab, setTab,
    templates, totalCount, search, onSearch, bg, onPickTemplate, onOpenPicker,
    S, L, dis, over, dropProps, txtRef,
    onTextChange, onAddLayer, onSelectLayer, onDeleteLayer,
    onSelectFirstText, onSetL, onPlace, onApplyLook, onFontChange,
    onChooseFile, onResetFx, onFxChange, showTemplates = true,
}) {
    const onTabKey = (e, i) => {
        const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) {
            const nx = TABS[(i + n + TABS.length) % TABS.length][0];
            setTab(nx);
            document.getElementById("mms-tab-" + nx)?.focus();
        }
    };

    const activeLayer = L || (S.layers.length ? S.layers[S.layers.length - 1] : null);

    return (
        <aside className="card panel" aria-label="Controls">
            <div className="tabs" role="tablist" aria-label="Editor sections">
                {TABS.map(([id, label, Icon], i) => (
                    <button
                        key={id}
                        className="tab flex items-center justify-center gap-2"
                        role="tab"
                        type="button"
                        id={"mms-tab-" + id}
                        aria-controls={"mms-pane-" + id}
                        aria-selected={tab === id}
                        tabIndex={tab === id ? 0 : -1}
                        onClick={() => setTab(id)}
                        onKeyDown={(e) => onTabKey(e, i)}
                    >
                        <Icon size={16} strokeWidth={1.9} aria-hidden="true" />
                        <span>{label}</span>
                    </button>
                ))}
            </div>

            {showTemplates && tab === "text" && (
                <TemplateStrip
                    templates={templates}
                    totalCount={totalCount}
                    search={search}
                    onSearch={onSearch}
                    bg={bg}
                    onPickTemplate={onPickTemplate}
                    onOpenPicker={onOpenPicker}
                />
            )}

            {tab === "text" && (
                <TextTabPane
                    S={S} L={L} dis={dis} txtRef={txtRef}
                    onAddLayer={onAddLayer} onSelectLayer={onSelectLayer}
                    onDeleteLayer={onDeleteLayer}
                    onSelectFirstText={onSelectFirstText} onSetL={onSetL} onFontChange={onFontChange}
                    onPlace={onPlace} onTextChange={onTextChange}
                />
            )}
            {tab === "style" && (
                <StyleTabPane
                    L={activeLayer} hasLayers={S.layers.length > 0} activeLookId={S.activeLook}
                    onApplyLook={onApplyLook} onSetL={onSetL} onFontChange={onFontChange}
                    onSelectFirstText={onSelectFirstText}
                />
            )}
            {tab === "image" && (
                <ImageTabPane
                    S={S} over={over} dropProps={dropProps}
                    onChooseFile={onChooseFile}
                    onResetFx={onResetFx} onFxChange={onFxChange}
                />
            )}
        </aside>
    );
}
