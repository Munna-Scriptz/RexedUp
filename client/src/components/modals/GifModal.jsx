import React, { useEffect } from "react";

/** Shown only after clicking "Make GIF"; holds GIF width and GIPHY upload controls. */
export default function GifModal({ gifWidth, onGifWidthChange, onGenerate, onClose, progress, busy }) {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        const onKeyDown = (event) => {
            if (event.key === "Escape" && !busy) onClose();
        };
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [onClose, busy]);

    return (
        <div
            className="overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mms-gifTitle"
            onClick={(e) => { if (e.target === e.currentTarget && !busy) onClose(); }}
        >
            <div className="sheet max-w-md">
                <h2 id="mms-gifTitle">Make a GIF</h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                        <label htmlFor="gifWidth">GIF width</label>
                        <select
                            id="gifWidth"
                            value={String(gifWidth)}
                            disabled={busy}
                            onChange={(e) => onGifWidthChange(Number(e.target.value))}
                        >
                            <option value="320">320 px</option>
                            <option value="480">480 px</option>
                            <option value="640">640 px</option>
                        </select>
                    </div>
                    <a className="btn sm" href="https://giphy.com/upload" target="_blank" rel="noreferrer noopener">
                        Upload to GIPHY
                    </a>
                </div>

                <p className="text-xs leading-relaxed text-slate-400">
                    Choose a width and create your GIF locally in the browser. To post to GIPHY, create the GIF first, save it, then use the upload link.
                </p>

                {progress !== null && <div className="progress"><i style={{ width: progress + "%" }} /></div>}

                <div className="row justify-end">
                    <button className="btn" type="button" disabled={busy} onClick={onClose}>Cancel</button>
                    <button className="btn primary" type="button" disabled={busy} autoFocus onClick={onGenerate}>
                        {busy ? "Creating GIF…" : "Create GIF"}
                    </button>
                </div>
            </div>
        </div>
    );
}
