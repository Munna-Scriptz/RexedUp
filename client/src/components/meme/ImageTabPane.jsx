import React from "react";
import { Svg, Slider } from "./EditorPrimitives.jsx";

export default function ImageTabPane({ S, over, dropProps, fileRef, onChooseFile, onLoadImageFile, onResetFx, onFxChange }) {
    return (
        <div className="tabpane" id="mms-pane-image" role="tabpanel" aria-labelledby="mms-tab-image">
            <div className={"drop" + (over ? " over" : "")} {...dropProps}>
                <Svg sw={1.8}><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></Svg>
                <p><b>Use your own image</b>Drop a file here, paste from the clipboard, or choose one.</p>
                <button className="btn sm" type="button" style={{ marginLeft: "auto" }} onClick={onChooseFile}>Choose</button>
                <input type="file" ref={fileRef} accept="image/*" hidden onChange={(e) => { onLoadImageFile(e.target.files[0]); e.target.value = ""; }} />
            </div>
            <div className="sep" />
            <div className="field-head"><span className="lbl">Picture adjustments</span>
                <button className="btn sm" type="button" onClick={onResetFx}>Reset</button></div>
            <div className="sliders">
                {[["brightness", "Brightness", -60, 60], ["contrast", "Contrast", -60, 80], ["saturation", "Saturation", -100, 100], ["blur", "Blur", 0, 20], ["dim", "Darken", 0, 90], ["vignette", "Vignette", 0, 100]].map(([k, label, mn, mx]) => (
                    <Slider key={k} id={k} label={label} val={S.fx[k]} min={mn} max={mx} step={1} onChange={(v) => onFxChange(k, v)} />
                ))}
            </div>
        </div>
    );
}
