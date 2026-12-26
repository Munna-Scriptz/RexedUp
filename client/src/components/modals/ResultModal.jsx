import React from "react";
import ImageWithLoader from "../ui/ImageWithLoader.jsx";

/** Export preview dialog shared by PNG copy fallback, Save and GIF creation. */
export default function ResultModal({ result, onSave, onCopy, onClose }) {
    if (!result) return null;
    const isGif = /gif$/.test(result.name);
    const isPng = /png$/.test(result.name);

    return (
        <div
            className="overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mms-ovTitle"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="sheet">
                <h2 id="mms-ovTitle">{isGif ? "Your GIF is ready" : "Your meme is ready"}</h2>
                <div className="pv"><ImageWithLoader src={result.url} alt="Exported meme preview" /></div>
                <div className="meta">{result.meta}</div>
                <div className="row">
                    <button className="btn primary" type="button" autoFocus onClick={onSave}>Save file</button>
                    {isPng && <button className="btn" type="button" onClick={onCopy}>Copy image</button>}
                    <a className="btn" href="https://giphy.com/upload" target="_blank" rel="noreferrer noopener">Open GIPHY upload</a>
                    <button className="btn" type="button" style={{ marginLeft: "auto" }} onClick={onClose}>Close</button>
                </div>
                <div className="meta ui">If saving is blocked in your view, press and hold the image (or right-click it) and choose Save image.</div>
            </div>
        </div>
    );
}
