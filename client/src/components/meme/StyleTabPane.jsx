import React from "react";
import { TEMPLATES } from "../../data/memeTemplates.js";
import TextAppearanceControls from "./TextAppearanceControls.jsx";

export default function StyleTabPane({ L, onApplyLook, onSetL, onFontChange }) {
    return (
        <div className="tabpane" id="mms-pane-style" role="tabpanel" aria-labelledby="mms-tab-style">
            <div>
                <div className="field-head"><span className="lbl">Looks</span><span className="lbl nocase">Effect, font and colors in one tap</span></div>
                <div className="looks">
                    {TEMPLATES.map((t) => (
                        <button key={t.id} className="chip" type="button" onClick={() => onApplyLook(t.look)}>{t.name}</button>
                    ))}
                </div>
            </div>
            <TextAppearanceControls
                layer={L}
                onChange={onSetL}
                onFontChange={onFontChange}
                idPrefix="home-style"
            />
        </div>
    );
}
