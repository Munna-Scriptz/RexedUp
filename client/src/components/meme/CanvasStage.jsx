import React from "react";
import { ImagePlus, LoaderCircle } from "lucide-react";
import { Svg } from "./EditorPrimitives.jsx";
import LayerChips from "./LayerChips.jsx";
import QuickTemplateStrip from "./QuickTemplateStrip.jsx";
import SelectionControls from "./SelectionControls.jsx";

export default function CanvasStage({
    cvRef, mobileTxtRef, fileRef, dropProps, canvasLoading, onDown, onMove, onUp,
    onChooseFile, onLoadImageFile,
    S, L, activeLayer, onTextChange, selectLayer, onSelectFirstText, onAddLayer,
    onEditSelected, onDeleteLayer, onResizeSelected,
    templates, onPickTemplate, onOpenTemplatePicker,
    onSavePng, onCopyImage, onOpenGifModal, onResetPosition, prog,
    actions, showNote = true, showTemplates = true,
}) {
    return (
        <section className="stage-col" aria-label="Canvas">
            <div className="card stage" {...dropProps}>
                <div className="stage-head">
                    <div className="hint">
                        <Svg><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20" /></Svg>
                        <span>Tap text to edit · Drag to move · Pinch to resize</span>
                    </div>
                </div>

                <div className="viewport relative" aria-label="Meme canvas">
                    {canvasLoading && (
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-bg">
                            <LoaderCircle className="h-7 w-7 animate-spin text-cyan-400" />
                        </div>
                    )}
                    <canvas
                        ref={cvRef}
                        className="cv"
                        width={1280}
                        height={720}
                        onPointerDown={onDown}
                        onPointerMove={onMove}
                        onPointerUp={onUp}
                        onPointerCancel={onUp}
                    />
                    <SelectionControls
                        canvasRef={cvRef}
                        layer={L}
                        onEdit={onEditSelected}
                        onDelete={onDeleteLayer}
                        onResize={onResizeSelected}
                    />
                    {S.bg.kind === "blank" && (
                        <button
                            type="button"
                            className="absolute inset-0 z-[1] flex w-full cursor-pointer flex-col items-center justify-center gap-2 border-0 bg-transparent px-6 text-center"
                            aria-label="Choose a meme image to upload"
                            onClick={onChooseFile}
                        >
                            <ImagePlus size={28} strokeWidth={1.7} className="text-cyan-300/80" aria-hidden="true" />
                            <span className="text-sm font-semibold text-slate-200">Add your meme image</span>
                            <span className="text-xs text-slate-400">Click here, drop a file, or use the Image tab</span>
                        </button>
                    )}
                    <input
                        type="file"
                        ref={fileRef}
                        accept="image/*"
                        hidden
                        onChange={(e) => { onLoadImageFile(e.target.files[0]); e.target.value = ""; }}
                    />
                </div>

                <div className="mobile-text-editor">
                    <label className="lbl" htmlFor="mobile-txt">Edit text <span className="lbl nocase">Tap text on the image to type</span></label>
                    <textarea
                        id="mobile-txt"
                        ref={mobileTxtRef}
                        rows={3}
                        placeholder="Type your meme text"
                        onPointerDown={onSelectFirstText} onFocus={onSelectFirstText}
                        value={activeLayer ? activeLayer.text : ""}
                        onChange={onTextChange}
                        className="!text-sm"
                    />
                    <div className="field-head !mb-0">
                        <span className="lbl">Text layers</span>
                        <button className="btn sm" type="button" onClick={onAddLayer}>+ Add text</button>
                    </div>
                    <LayerChips compact layers={S.layers} selectedId={S.sel} onSelect={selectLayer} onRemove={onDeleteLayer} />
                </div>

                {/* Phone-only: shared 10-template horizontal strip above actions */}
                {showTemplates && <div className="mobile-template-strip hidden max-[681px]:block">
                    <QuickTemplateStrip
                        templates={templates}
                        bg={S.bg}
                        onPickTemplate={onPickTemplate}
                        onOpenPicker={onOpenTemplatePicker}
                    />
                </div>}

                {actions === undefined ? (
                    <div className="actions">
                        <button className="btn primary" type="button" onClick={onSavePng}>
                            <Svg><path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16" /></Svg>Save PNG
                        </button>
                        <button className="btn" type="button" onClick={onCopyImage}>
                            <Svg><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></Svg>Copy image
                        </button>
                        <button className="btn" type="button" onClick={onOpenGifModal}>
                            <Svg><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M8 11v2M8 11h-1.5a1 1 0 0 0-1 1v0a1 1 0 0 0 1 1H8M12 10v4M16 10h2M16 10v4M16 12h1.5" /></Svg>Make GIF
                        </button>
                        <button className="btn" type="button" onClick={onResetPosition}>
                            <Svg><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" /></Svg>Reset position
                        </button>
                    </div>
                ) : actions}
                {prog !== null && <div className="progress"><i style={{ width: prog + "%" }} /></div>}
            </div>

            {showNote && <div className="card note !hidden sm:!inline-flex">
                <Svg><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></Svg>
                <div><b>Everything stays on your device</b>Images and text are rendered on this page and never uploaded. To post to GIPHY, make the GIF, save it, then use the upload link.</div>
            </div>}
        </section>
    );
}
