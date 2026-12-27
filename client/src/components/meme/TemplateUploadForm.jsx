import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Link } from "react-router";
import { CloudUpload, ImagePlus, Plus, Upload, X } from "lucide-react";
import { TEMPLATES } from "../../data/memeTemplates";
import { loadFont, newLayer, renderScene } from "../../lib/meme/canvasEngine";
import { getDbTemplateSlug, templatePath } from "../../lib/seo/seoMeta";
import { useUploadMemeTemplateMutation } from "../../api";
import { Slider } from "./EditorPrimitives";
import TextAppearanceControls from "./TextAppearanceControls";
import "../../styles/memeEditor.css";

const BUILTIN_SLUGS = new Set(TEMPLATES.map((t) => t.slug));

/** Shared upload canvas for both the public Publish page and /admin/upload. */
const TemplateUploadForm = ({ mode = "publish" }) => {
    const isAdmin = mode === "admin";
    const idPrefix = isAdmin ? "admin" : "publish";
    const [, rerender] = useReducer((value) => value + 1, 0);
    const canvasRef = useRef(null);
    const fileRef = useRef(null);
    const engine = useRef(null);
    const [fileName, setFileName] = useState("");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [creatorName, setCreatorName] = useState("");
    const [instagram, setInstagram] = useState("");
    const [tiktok, setTiktok] = useState("");
    const [tags, setTags] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [publishedSlug, setPublishedSlug] = useState("");
    const [isDraggingFile, setIsDraggingFile] = useState(false);
    const [editorTab, setEditorTab] = useState("text");
    const [upload, { isLoading }] = useUploadMemeTemplateMutation();

    if (!engine.current) {
        const state = {
            layers: [],
            sel: null,
            nextId: 1,
            guides: { x: false, y: false },
            showOverlay: false,
            bg: { kind: "img", id: `${idPrefix}-upload`, img: null },
        };
        engine.current = {
            state,
            base: document.createElement("canvas"),
            final: document.createElement("canvas"),
            context: null,
            hasImage: false,
            pointer: null,
            raf: 0,
        };
    }
    const editor = engine.current;
    const state = editor.state;
    const selectedLayer = state.layers.find((layer) => layer.id === state.sel) || null;

    const draw = useCallback(() => {
        cancelAnimationFrame(editor.raf);
        editor.raf = requestAnimationFrame(() => {
            const canvas = canvasRef.current;
            if (!canvas || !editor.context || !editor.hasImage) return;
            renderScene(editor.context, canvas.width, canvas.height, { ui: true }, state, editor.final);
        });
    }, [editor, state]);

    const refresh = () => {
        rerender();
        draw();
    };

    useEffect(() => {
        editor.context = canvasRef.current?.getContext("2d") || null;
        const onResize = () => draw();
        window.addEventListener("resize", onResize);
        return () => {
            cancelAnimationFrame(editor.raf);
            window.removeEventListener("resize", onResize);
            if (state.bg.img?.src?.startsWith("blob:")) URL.revokeObjectURL(state.bg.img.src);
        };
    }, [draw, editor]);

    const loadImage = (file) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError("Choose a valid image file.");
            return;
        }
        setError("");
        setSuccess("");
        setPublishedSlug("");
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => {
            const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
            const width = Math.max(2, Math.round(image.naturalWidth * scale));
            const height = Math.max(2, Math.round(image.naturalHeight * scale));
            editor.base.width = width;
            editor.base.height = height;
            editor.final.width = width;
            editor.final.height = height;
            editor.base.getContext("2d").drawImage(image, 0, 0, width, height);
            editor.final.getContext("2d").drawImage(editor.base, 0, 0);
            state.bg = { kind: "img", id: `${idPrefix}-upload`, img: image };
            editor.hasImage = true;
            setFileName(file.name);
            refresh();
            URL.revokeObjectURL(objectUrl);
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            setError("Could not open this image. Try a PNG, JPG, or WebP file.");
        };
        image.src = objectUrl;
    };

    const setLayer = (key, value) => {
        if (!selectedLayer) return;
        selectedLayer[key] = value;
        if (key === "font") loadFont(value, draw);
        refresh();
    };

    const addTextLayer = () => {
        if (!editor.hasImage) return;
        const layer = newLayer(state, {
            text: "YOUR TEXT",
            font: "Oswald",
            style: "plain",
            color: "#ffffff",
            glow: "#06b6d4",
            strength: 80,
            size: 12,
            align: "center",
            x: 0.5,
            y: 0.5,
            allCaps: true,
        });
        state.layers.push(layer);
        state.sel = layer.id;
        loadFont(layer.font, draw);
        refresh();
    };

    const removeLayer = (layerId) => {
        state.layers = state.layers.filter((layer) => layer.id !== layerId);
        if (state.sel === layerId) state.sel = state.layers.at(-1)?.id ?? null;
        refresh();
    };

    const pointerPosition = (event) => {
        const bounds = canvasRef.current.getBoundingClientRect();
        return {
            x: (event.clientX - bounds.left) / bounds.width,
            y: (event.clientY - bounds.top) / bounds.height,
            clientX: event.clientX,
            clientY: event.clientY,
        };
    };

    const handlePointerDown = (event) => {
        if (!editor.hasImage) return;
        event.preventDefault();
        const point = pointerPosition(event);
        const canvas = canvasRef.current;
        const px = point.x * canvas.width;
        const py = point.y * canvas.height;
        const hitLayer = [...state.layers].reverse().find((layer) => {
            const bounds = layer._b;
            if (!bounds) return false;
            const angle = -bounds.rot * Math.PI / 180;
            const dx = px - bounds.cx;
            const dy = py - bounds.cy;
            const localX = dx * Math.cos(angle) - dy * Math.sin(angle);
            const localY = dx * Math.sin(angle) + dy * Math.cos(angle);
            return Math.abs(localX) <= bounds.w / 2 + canvas.width * 0.015 &&
                Math.abs(localY) <= bounds.h / 2 + canvas.width * 0.015;
        });
        if (hitLayer) state.sel = hitLayer.id;
        editor.pointer = { id: event.pointerId, point };
        state.showOverlay = true;
        canvas.setPointerCapture(event.pointerId);
        refresh();
    };

    const handlePointerMove = (event) => {
        if (!editor.pointer || editor.pointer.id !== event.pointerId) return;
        const point = pointerPosition(event);
        const layer = state.layers.find((item) => item.id === state.sel);
        if (layer) {
            layer.x = Math.max(0, Math.min(1, layer.x + point.x - editor.pointer.point.x));
            layer.y = Math.max(0, Math.min(1, layer.y + point.y - editor.pointer.point.y));
        }
        editor.pointer.point = point;
        draw();
    };

    const handlePointerUp = (event) => {
        if (editor.pointer?.id !== event.pointerId) return;
        editor.pointer = null;
        state.showOverlay = false;
        refresh();
    };

    const submitTemplate = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        setPublishedSlug("");
        if (!editor.hasImage) {
            setError("Choose a meme image before publishing.");
            return;
        }
        if (!name.trim()) {
            setError("Enter a name for your meme.");
            return;
        }
        if (!state.layers.length) {
            setError("Add at least one text layer to your meme.");
            return;
        }

        const firstLayer = state.layers[0];
        const template = {
            name: name.trim(),
            description: description.trim(),
            creatorName: creatorName.trim(),
            instagram: instagram.trim(),
            tiktok: tiktok.trim(),
            tags: isAdmin ? tags.split(",").map((tag) => tag.trim()).filter(Boolean) : [],
            imageDataUrl: editor.base.toDataURL("image/jpeg", 0.9),
            text: firstLayer.text,
            texts: state.layers.map(({ id: _layerId, _b, ...layer }) => layer),
            look: {
                style: firstLayer.style,
                glow: firstLayer.glow,
                color: firstLayer.color,
                font: firstLayer.font,
                strength: firstLayer.strength,
            },
            size: firstLayer.size,
            textPositions: state.layers.map(({ x, y }) => ({ x, y })),
            allCaps: firstLayer.allCaps,
            shrinkAbove: firstLayer.shrinkAbove,
            textAlignment: firstLayer.align || "center",
        };

        try {
            const created = await upload(template).unwrap();
            const saved = created?.data || created;
            if (isAdmin) {
                setSuccess("Meme uploaded. It is now available in the template library.");
            } else {
                setPublishedSlug(getDbTemplateSlug(saved, BUILTIN_SLUGS));
                setSuccess("Published! Your meme is now in the template library.");
            }
            setName("");
            setDescription("");
            setCreatorName("");
            setInstagram("");
            setTiktok("");
            setTags("");
        } catch (requestError) {
            setError(requestError?.data?.message || requestError?.data?.error || requestError?.error || "Upload failed. Please try again.");
        }
    };

    return (
        <div className="mms admin-uploader">
            <main className="admin-uploader-wrap">
                <header className={`${isAdmin ? "hidden lg:flex" : "flex flex-wrap"} items-center justify-between gap-3 pt-4`}>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                            {isAdmin ? "Upload a meme" : "Publish a meme"}
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            {isAdmin
                                ? "Choose your image, add text, drag it into place, and upload it to your library."
                                : "Share a meme template with everyone. No account needed — just add an image, a name, and your text."}
                        </p>
                    </div>
                    <span className="admin-uploader-step"><ImagePlus size={16} /> {isAdmin ? "Build a template" : "Community upload"}</span>
                </header>

                <form className="admin-uploader-grid" onSubmit={submitTemplate}>
                    <section className="admin-uploader-stage">
                        <div className="card stage">
                            <div className="stage-head">
                                <div className="hint">
                                    <ImagePlus />
                                    <span>{editor.hasImage ? "Drag text directly on the image to position it." : "Start by choosing the image for your meme."}</span>
                                </div>
                                {editor.hasImage && (
                                    <button type="button" className="btn sm" onClick={() => fileRef.current?.click()}>
                                        <ImagePlus /> Change image
                                    </button>
                                )}
                            </div>
                            <div
                                className={`admin-canvas-wrap${isDraggingFile ? " is-over" : ""}${editor.hasImage ? " has-image" : ""}`}
                                onDragOver={(event) => { event.preventDefault(); setIsDraggingFile(true); }}
                                onDragLeave={() => setIsDraggingFile(false)}
                                onDrop={(event) => {
                                    event.preventDefault();
                                    setIsDraggingFile(false);
                                    loadImage(event.dataTransfer.files?.[0]);
                                }}
                            >
                                <canvas
                                    ref={canvasRef}
                                    className="admin-meme-canvas"
                                    width={960}
                                    height={600}
                                    onPointerDown={handlePointerDown}
                                    onPointerMove={handlePointerMove}
                                    onPointerUp={handlePointerUp}
                                    onPointerCancel={handlePointerUp}
                                />
                                {!editor.hasImage && (
                                    <div className="admin-empty-canvas">
                                        <span><CloudUpload size={26} /></span>
                                        <b>Your canvas is empty</b>
                                        <p>Choose an image to start building your meme.</p>
                                        <button type="button" className="btn primary" onClick={() => fileRef.current?.click()}>
                                            <ImagePlus size={16} /> Choose image
                                        </button>
                                        <small>PNG, JPG, or WebP</small>
                                    </div>
                                )}
                            </div>
                            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(event) => {
                                loadImage(event.target.files?.[0]);
                                event.target.value = "";
                            }} />
                            {fileName && <p className="admin-file-name"><ImagePlus size={14} /> {fileName}</p>}
                            {editor.hasImage && (
                                <div className="admin-canvas-footer">
                                    <span>Drag text on the canvas to place it</span>
                                    <span>{state.layers.length} text {state.layers.length === 1 ? "layer" : "layers"}</span>
                                </div>
                            )}
                        </div>
                    </section>

                    <aside className="card admin-uploader-panel">
                        <div className="admin-panel-heading">
                            <div>
                                <h2>{isAdmin ? "Template details" : "Meme details"}</h2>
                                <p>{isAdmin ? "Name it, add text and customize the look." : "Name your meme, tell us what it's about, and add your text."}</p>
                            </div>
                        </div>
                        <div className="admin-template-fields">
                            <label className="admin-editor-label admin-meta-label">
                                <span className="admin-meta-title">Meme name</span>
                                <input
                                    required
                                    maxLength={100}
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="e.g. Shadow Domain"
                                    className="w-full rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                />
                            </label>

                            {isAdmin ? (
                                <label className="admin-editor-label admin-meta-label">
                                    <span className="admin-meta-title">
                                        Tags <small>· optional, comma separated</small>
                                    </span>
                                    <input
                                        value={tags}
                                        onChange={(event) => setTags(event.target.value)}
                                        placeholder="anime, jjk, reaction"
                                        className="w-full rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                    />
                                </label>
                            ) : (
                                <>
                                    <label className="admin-editor-label admin-meta-label">
                                        <span className="admin-meta-title">
                                            Description <small>· optional</small>
                                        </span>
                                        <textarea
                                            rows={2}
                                            maxLength={300}
                                            value={description}
                                            onChange={(event) => setDescription(event.target.value)}
                                            placeholder="What's the joke or context?"
                                            className="w-full resize-none rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                        />
                                    </label>

                                    <label className="admin-editor-label admin-meta-label">
                                        <span className="admin-meta-title">
                                            Your name <small>· optional</small>
                                        </span>
                                        <input
                                            maxLength={60}
                                            value={creatorName}
                                            onChange={(event) => setCreatorName(event.target.value)}
                                            placeholder="Leave empty to publish as Anonymous"
                                            className="w-full rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                        />
                                    </label>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <label className="admin-editor-label admin-meta-label">
                                            <span className="admin-meta-title">
                                                Instagram <small>· optional</small>
                                            </span>
                                            <input
                                                maxLength={120}
                                                value={instagram}
                                                onChange={(event) => setInstagram(event.target.value)}
                                                placeholder="@handle"
                                                className="w-full rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                            />
                                        </label>
                                        <label className="admin-editor-label admin-meta-label">
                                            <span className="admin-meta-title">
                                                TikTok <small>· optional</small>
                                            </span>
                                            <input
                                                maxLength={120}
                                                value={tiktok}
                                                onChange={(event) => setTiktok(event.target.value)}
                                                placeholder="@handle"
                                                className="w-full rounded-lg border border-gray-700 bg-[#05080E] px-3 py-2 text-white placeholder:text-gray-500 outline-none focus:border-blue-500"
                                            />
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="admin-layer-section">
                            <div className="field-head">
                                <span className="lbl">Text layers</span>
                                <button type="button" disabled={!editor.hasImage} className="btn sm" onClick={addTextLayer}><Plus /> Add text</button>
                            </div>
                            {!state.layers.length ? (
                                <p className="admin-no-layers">Choose an image, then add a text layer to start.</p>
                            ) : (
                                <div className="admin-layer-list">
                                    {state.layers.map((layer, index) => (
                                        <div key={layer.id} className={`admin-layer-row${state.sel === layer.id ? " selected" : ""}`}>
                                            <button type="button" onClick={() => { state.sel = layer.id; refresh(); }} title={`Select text layer ${index + 1}`} className="admin-layer-select">
                                                <span>{index + 1}</span>
                                                <b>{layer.text.replace(/\n/g, " ") || "Empty text"}</b>
                                            </button>
                                            <button type="button" onClick={() => removeLayer(layer.id)} aria-label={`Delete text layer ${index + 1}`} className="admin-layer-remove"><X size={15} /></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {selectedLayer && (
                            <div className="admin-editor">
                                <div className="admin-editor-tabs" role="tablist" aria-label="Text controls">
                                    {["text", "style"].map((tab) => (
                                        <button
                                            key={tab}
                                            id={`${idPrefix}-editor-tab-${tab}`}
                                            type="button"
                                            role="tab"
                                            aria-selected={editorTab === tab}
                                            aria-controls={`${idPrefix}-editor-panel-${tab}`}
                                            onClick={() => setEditorTab(tab)}
                                        >
                                            {tab === "text" ? "Text" : "Style"}
                                        </button>
                                    ))}
                                </div>
                                {editorTab === "text" ? (
                                    <div id={`${idPrefix}-editor-panel-text`} role="tabpanel" aria-labelledby={`${idPrefix}-editor-tab-text`} className="admin-layer-controls">
                                        <label className="admin-editor-label">
                                            Text content
                                            <textarea rows={3} value={selectedLayer.text} onChange={(event) => setLayer("text", event.target.value)} placeholder="Type your meme text" />
                                        </label>
                                        <div>
                                            <div className="field-head"><label className="lbl" htmlFor={`${idPrefix}-layer-size`}>Text size</label><span className="val">{selectedLayer.size}%</span></div>
                                            <input id={`${idPrefix}-layer-size`} type="range" min="3" max="40" step="0.5" value={selectedLayer.size} onChange={(event) => setLayer("size", Number(event.target.value))} />
                                        </div>
                                        <div>
                                            <div className="field-head"><label className="lbl" htmlFor={`${idPrefix}-layer-rotation`}>Rotation</label><span className="val">{selectedLayer.rot}°</span></div>
                                            <input id={`${idPrefix}-layer-rotation`} type="range" min="-180" max="180" step="1" value={selectedLayer.rot} onChange={(event) => setLayer("rot", Number(event.target.value))} />
                                        </div>
                                        <div>
                                            <div className="field-head"><label className="lbl" htmlFor={`${idPrefix}-layer-opacity`}>Opacity</label><span className="val">{selectedLayer.opacity}%</span></div>
                                            <input id={`${idPrefix}-layer-opacity`} type="range" min="5" max="100" step="1" value={selectedLayer.opacity} onChange={(event) => setLayer("opacity", Number(event.target.value))} />
                                        </div>
                                        <Slider id={`${idPrefix}-layer-spacing`} label="Letter spacing" val={selectedLayer.spacing ?? 0} min={-5} max={40} step={1} onChange={(value) => setLayer("spacing", value)} />
                                        <Slider id={`${idPrefix}-layer-stroke-width`} label="Stroke width" val={selectedLayer.strokeWidth ?? 0} unit="%" min={0} max={20} step={0.5} onChange={(value) => setLayer("strokeWidth", value)} />
                                        <div>
                                            <span className="lbl">Text alignment</span>
                                            <div className="admin-align-controls">
                                                {["left", "center", "right"].map((alignment) => (
                                                    <button key={alignment} type="button" aria-pressed={selectedLayer.align === alignment} onClick={() => setLayer("align", alignment)}>{alignment}</button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="admin-toggle-row">
                                            <label>All caps<input type="checkbox" checked={!!selectedLayer.allCaps} onChange={(event) => setLayer("allCaps", event.target.checked)} /></label>
                                            <label>Shrink lines above the last one<input type="checkbox" checked={!!selectedLayer.shrinkAbove} onChange={(event) => setLayer("shrinkAbove", event.target.checked)} /></label>
                                            <label>Auto-fit to image width<input type="checkbox" checked={!!selectedLayer.fit} onChange={(event) => setLayer("fit", event.target.checked)} /></label>
                                        </div>
                                    </div>
                                ) : (
                                    <div id={`${idPrefix}-editor-panel-style`} role="tabpanel" aria-labelledby={`${idPrefix}-editor-tab-style`} className="admin-layer-controls">
                                        <TextAppearanceControls
                                            layer={selectedLayer}
                                            onChange={setLayer}
                                            onFontChange={(font) => setLayer("font", font)}
                                            idPrefix={`${idPrefix}-style`}
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="admin-upload-actions">
                            {error && <p className="admin-upload-feedback error" role="alert">{error}</p>}
                            {success && (
                                <div className="admin-upload-feedback success" role="status">
                                    <p>{success}</p>
                                    {!isAdmin && publishedSlug && (
                                        <Link className="mt-1 inline-block text-xs font-semibold text-cyan-300 underline hover:text-cyan-200" to={templatePath(publishedSlug)}>
                                            View your template →
                                        </Link>
                                    )}
                                </div>
                            )}
                            <button type="submit" disabled={isLoading || !editor.hasImage || !state.layers.length} className="btn primary admin-submit-button">
                                <Upload size={16} /> {isLoading ? (isAdmin ? "Uploading meme…" : "Publishing meme…") : (isAdmin ? "Upload meme" : "Publish meme")}
                            </button>
                        </div>
                    </aside>
                </form>
            </main>
        </div>
    );
};

export default TemplateUploadForm;
