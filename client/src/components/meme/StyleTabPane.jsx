import React from "react";
import { TEMPLATES } from "../../data/memeTemplates.js";
import TextAppearanceControls from "./TextAppearanceControls.jsx";

export default function StyleTabPane({ L, hasLayers, activeLookId, onApplyLook, onSetL, onFontChange, onSelectFirstText }) {
    return (
        <div className="tabpane" id="mms-pane-style" role="tabpanel" aria-labelledby="mms-tab-style">
            <div>
                <div className="field-head"><span className="lbl">Looks</span><span className="lbl nocase">Effect, font and colors in one tap</span></div>
                <div className="looks">
                    {TEMPLATES.map((t) => (
                        <button
                            key={t.id}
                            className="chip aria-pressed:!border-cyan-400/80 aria-pressed:!bg-cyan-400/10 aria-pressed:!text-cyan-200 aria-pressed:!font-bold"
                            type="button"
                            disabled={!hasLayers}
                            aria-pressed={activeLookId === t.id}
                            onClick={() => onApplyLook(t.look, t.id)}
                        >
                            {t.name}
                        </button>
                    ))}
                </div>
            </div>
            <TextAppearanceControls
                layer={L}
                hasLayers={hasLayers}
                onSelectFirstText={onSelectFirstText}
                onChange={onSetL}
                onFontChange={onFontChange}
                idPrefix="home-style"
            />
        </div>
    );
}
