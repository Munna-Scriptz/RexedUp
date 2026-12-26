import React from "react";
import {
    AlignLeft, AlignCenter, AlignRight, AlignVerticalJustifyStart,
    AlignVerticalJustifyEnd, AlignHorizontalJustifyCenter, CaseUpper,
    ArrowUpToLine, Maximize2, Copy, Trash2,
} from "lucide-react";
import { PHRASES } from "../../data/memeTemplates.js";
import { Slider } from "./EditorPrimitives.jsx";
import LayerChips from "./LayerChips.jsx";

export default function TextTabPane({
    S, L, dis, txtRef, onAddLayer, onSelectLayer, onDuplicate, onDeleteLayer,
    onSelectFirstText, onSetL, onPlace, onTextChange,
}) {
    return (
        <div className="tabpane" id="mms-pane-text" role="tabpanel" aria-labelledby="mms-tab-text">
            <div>
                <div className="field-head"><span className="lbl">Text layers</span>
                    <button className="btn sm" type="button" onClick={onAddLayer}>+ Add text</button></div>
                <LayerChips layers={S.layers} selectedId={S.sel} onSelect={onSelectLayer} />
                <div className="row" style={{ marginTop: 8 }}>
                    <button className="btn sm flex items-center justify-center gap-2" type="button" disabled={dis} onClick={onDuplicate}>
                        <Copy size={15} />Duplicate
                    </button>
                    <button className="btn sm danger flex items-center justify-center gap-2" type="button" disabled={dis} onClick={onDeleteLayer}>
                        <Trash2 size={15} />Delete
                    </button>
                </div>
            </div>

            <div>
                <div className="field-head"><label className="lbl" htmlFor="txt">Text content</label><span className="lbl nocase">One line per row</span></div>
                <textarea id="txt" ref={txtRef} rows={3} placeholder="Type your meme text"
                    onPointerDown={onSelectFirstText} onFocus={onSelectFirstText}
                    value={L ? L.text : ""} onChange={onTextChange} />
                <div className="row" style={{ marginTop: 8 }}>
                    {PHRASES.map((t) => (
                        <button key={t} className="chip" type="button" onClick={() => { onSelectFirstText(); onTextChange({ target: { value: t } }); }}>{t}</button>
                    ))}
                </div>
            </div>

            <div className="sliders">
                <Slider id="size" label="Size" val={L ? L.size : 0} unit="%" min={3} max={40} step={0.5} disabled={dis} onChange={(v) => onSetL("size", v)} />
                <Slider id="rot" label="Rotation" val={L ? L.rot : 0} unit="°" min={-180} max={180} step={1} disabled={dis} onChange={(v) => onSetL("rot", v)} />
                <Slider id="opacity" label="Opacity" val={L ? L.opacity : 0} unit="%" min={5} max={100} step={1} disabled={dis} onChange={(v) => onSetL("opacity", v)} />
                <Slider id="spacing" label="Letter spacing" val={L ? L.spacing : 0} min={-5} max={40} step={1} disabled={dis} onChange={(v) => onSetL("spacing", v)} />
                <Slider id="stroke-width-text" label="Stroke width" val={L ? (L.strokeWidth ?? 0) : 0} unit="%" min={0} max={20} step={0.5} disabled={dis} onChange={(v) => onSetL("strokeWidth", v)} />
            </div>

            <div>
                <div className="field-head"><span className="lbl">Text alignment</span></div>
                <div className="row">
                    {[
                        { id: "left", label: "Left", Icon: AlignLeft },
                        { id: "center", label: "Center", Icon: AlignCenter },
                        { id: "right", label: "Right", Icon: AlignRight },
                    ].map(({ id, label, Icon }) => (
                        <button key={id} className="chip flex items-center justify-center gap-2" type="button"
                            aria-label={label} title={label} aria-pressed={!!L && (L.align || "left") === id}
                            onClick={() => onSetL("align", id)}>
                            <Icon size={16} strokeWidth={1.8} /><span>{label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <div className="field-head"><span className="lbl">Place</span></div>
                <div className="row">
                    <button className="chip flex items-center justify-center gap-2" type="button" onClick={() => onPlace("top")}>
                        <AlignVerticalJustifyStart size={16} />Top
                    </button>
                    <button className="chip flex items-center justify-center gap-2" type="button" onClick={() => onPlace("bottom")}>
                        <AlignVerticalJustifyEnd size={16} />Bottom
                    </button>
                    <button className="chip flex items-center justify-center gap-2" type="button" onClick={() => onPlace("center")}>
                        <AlignHorizontalJustifyCenter size={16} />Center horizontally
                    </button>
                </div>
            </div>

            <div className="sep" />
            <div className="toggles">
                {[
                    ["allCaps", "All caps", CaseUpper],
                    ["shrinkAbove", "Shrink lines above the last one", ArrowUpToLine],
                    ["fit", "Auto-fit to image width", Maximize2],
                ].map(([k, label, Icon]) => (
                    <label key={k} className="toggle">
                        <span className="flex items-center gap-2">
                            <Icon size={16} strokeWidth={1.8} />{label}
                        </span>
                        <input type="checkbox" checked={L ? !!L[k] : false} disabled={dis}
                            onChange={(e) => onSetL(k, e.target.checked)} />
                    </label>
                ))}
            </div>
        </div>
    );
}
