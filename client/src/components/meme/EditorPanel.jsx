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
    tab, setTab, onTabKey,
    templates, totalCount, search, onSearch, bg, onPickTemplate, onOpenPicker,
    S, L, dis, over, dropProps, txtRef, fileRef,
    onTextChange, onAddLayer, onSelectLayer, onDuplicate, onDeleteLayer,
    onSelectFirstText, onSetL, onPlace, onApplyLook, onFontChange,
    onChooseFile, onLoadImageFile, onResetFx, onFxChange,
}) {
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

            {tab === "text" && (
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
                    onDuplicate={onDuplicate} onDeleteLayer={onDeleteLayer}
                    onSelectFirstText={onSelectFirstText} onSetL={onSetL} onPlace={onPlace} onTextChange={onTextChange}
                />
            )}
            {tab === "style" && (
                <StyleTabPane L={L} onApplyLook={onApplyLook} onSetL={onSetL} onFontChange={onFontChange} />
            )}
            {tab === "image" && (
                <ImageTabPane
                    S={S} over={over} dropProps={dropProps} fileRef={fileRef}
                    onChooseFile={onChooseFile} onLoadImageFile={onLoadImageFile}
                    onResetFx={onResetFx} onFxChange={onFxChange}
                />
            )}
        </aside>
    );
}
