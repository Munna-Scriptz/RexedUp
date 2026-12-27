import React, { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, FileText, Upload } from "lucide-react";
import { TEMPLATES } from "../../data/memeTemplates";
import { loadFont } from "../../lib/meme/canvasEngine";
import { getDbTemplateSlug, templatePath } from "../../lib/seo/seoMeta";
import { useUploadMemeTemplateMutation } from "../../api";
import useMemeEditor from "../../hooks/useMemeEditor";
import Navbar from "../common/Navbar.jsx";
import EditorFooter from "./EditorFooter.jsx";
import CanvasStage from "./CanvasStage.jsx";
import EditorPanel from "./EditorPanel.jsx";
import "../../styles/memeEditor.css";

const BUILTIN_SLUGS = new Set(TEMPLATES.map((t) => t.slug));
const FIELD_CLASS = "!w-full !rounded-xl !border !border-[var(--line-2)] !bg-[var(--bg)] !px-3.5 !py-2.5 !text-sm !font-normal !normal-case !tracking-normal !text-[var(--fg)] outline-none transition placeholder:!text-slate-500 focus:!border-cyan-400/70 focus:!ring-2 focus:!ring-cyan-400/15";

/** Shared publish/admin editor: same canvas, touch selection and Text/Style/Image tabs as Home. */
const TemplateUploadForm = ({ mode = "publish" }) => {
    const isAdmin = mode === "admin";
    const editor = useMemeEditor({ startBlank: true });
    const {
        cvRef, txtRef, mobileTxtRef, fileRef, S, L, dis, over, dropProps,
        cleanImageDataUrl, sync, redraw, setL, selectLayer, resizeSelected, focusTextEditor, addLayer, deleteLayer, place,
        loadImageFile, onDown, onMove, onUp, onFxChange, onResetFx, applyLook,
    } = editor;

    const [tab, setTab] = useState("text");
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [creatorName, setCreatorName] = useState("");
    const [instagram, setInstagram] = useState("");
    const [tiktok, setTiktok] = useState("");
    const [tags, setTags] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [publishedSlug, setPublishedSlug] = useState("");
    const [upload, { isLoading }] = useUploadMemeTemplateMutation();

    const onSelectFirstText = () => {
        if (!S.sel && S.layers.length) selectLayer(S.layers[0].id);
    };
    const onTextChange = (e) => {
        onSelectFirstText();
        const c = editor.cur();
        if (c) { c.text = e.target.value; S.dirty = true; sync(); }
    };
    const onFontChange = (font) => {
        setL("font", font);
        loadFont(font, redraw);
    };

    const submitTemplate = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        setPublishedSlug("");
        if (S.bg.kind === "blank") {
            setError("Choose a meme image first.");
            return;
        }
        if (!name.trim()) {
            setError("Enter a name for your meme.");
            return;
        }
        if (!S.layers.length) {
            setError("Add at least one text layer to your meme.");
            return;
        }

        /* Publish only the clean background image; text layers are stored separately so they stay editable and movable. */
        const imageDataUrl = cleanImageDataUrl("image/jpeg", 0.9);
        if (!imageDataUrl) {
            setError("The meme canvas is not ready.");
            return;
        }

        const firstLayer = S.layers[0];
        const template = {
            name: name.trim(),
            description: description.trim(),
            creatorName: creatorName.trim(),
            instagram: instagram.trim(),
            tiktok: tiktok.trim(),
            tags: isAdmin ? tags.split(",").map((tag) => tag.trim()).filter(Boolean) : [],
            imageDataUrl,
            text: firstLayer.text,
            texts: S.layers.map(({ id: _layerId, _b, ...layer }) => layer),
            look: {
                style: firstLayer.style,
                glow: firstLayer.glow,
                color: firstLayer.color,
                font: firstLayer.font,
                strength: firstLayer.strength,
                strokeColor: firstLayer.strokeColor,
                strokeOpacity: firstLayer.strokeOpacity,
                strokeWidth: firstLayer.strokeWidth,
            },
            size: firstLayer.size,
            textPositions: S.layers.map(({ x, y }) => ({ x, y })),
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
        <div className="mms">
            {!isAdmin && <Navbar />}
            <main>
                <header className="flex flex-wrap items-center justify-between gap-3 pt-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-100">
                            {isAdmin ? "Upload a meme" : "Publish a meme"}
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            {isAdmin
                                ? "Choose an image, add text, drag it into place, and upload it to your library."
                                : "Share a meme template with everyone. No account needed — upload an image, add text, then give it a name."}
                        </p>
                    </div>
                    <span className="admin-uploader-step"><Upload size={16} /> {isAdmin ? "Build a template" : "Community upload"}</span>
                </header>

                <form onSubmit={submitTemplate}>
                    <div className="app">
                        <CanvasStage
                            cvRef={cvRef}
                            mobileTxtRef={mobileTxtRef}
                            fileRef={fileRef}
                            dropProps={dropProps}
                            canvasLoading={false}
                            onDown={onDown}
                            onMove={onMove}
                            onUp={onUp}
                            onChooseFile={() => fileRef.current && fileRef.current.click()}
                            onLoadImageFile={loadImageFile}
                            S={S}
                            L={L}
                            activeLayer={L || S.layers[S.layers.length - 1] || null}
                            onTextChange={onTextChange}
                            selectLayer={selectLayer}
                            onSelectFirstText={onSelectFirstText}
                            onAddLayer={addLayer}
                            onEditSelected={() => { setTab("text"); setTimeout(() => focusTextEditor(), 0); }}
                            onDeleteLayer={deleteLayer}
                            onResizeSelected={resizeSelected}
                            templates={[]}
                            onPickTemplate={() => {}}
                            onOpenTemplatePicker={() => {}}
                            actions={null}
                            showNote={false}
                            showTemplates={false}
                        />

                        <EditorPanel
                            tab={tab}
                            setTab={setTab}
                            templates={[]}
                            totalCount={0}
                            search=""
                            onSearch={() => {}}
                            bg={S.bg}
                            onPickTemplate={() => {}}
                            onOpenPicker={() => {}}
                            S={S}
                            L={L}
                            dis={dis}
                            over={over}
                            dropProps={dropProps}
                            txtRef={txtRef}
                            onTextChange={onTextChange}
                            onAddLayer={addLayer}
                            onSelectLayer={selectLayer}
                            onDeleteLayer={deleteLayer}
                            onSelectFirstText={onSelectFirstText}
                            onSetL={setL}
                            onPlace={place}
                            onApplyLook={applyLook}
                            onFontChange={onFontChange}
                            onChooseFile={() => fileRef.current && fileRef.current.click()}
                            onResetFx={onResetFx}
                            onFxChange={onFxChange}
                            showTemplates={false}
                        />
                    </div>

                    <section
                        aria-label="Meme details"
                        className="mt-5 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6"
                    >
                        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
                            <div className="flex items-start gap-3">
                                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-cyan-400/10 text-cyan-300">
                                    <FileText size={18} aria-hidden="true" />
                                </span>
                                <div>
                                    <h2 className="text-base font-bold text-[var(--fg)]">Meme details</h2>
                                    <p className="mt-0.5 text-xs text-slate-400">
                                        {isAdmin
                                            ? "Name your upload and add optional tags before publishing to the library."
                                            : "Give your meme a name, an optional description, and credit yourself if you want."}
                                    </p>
                                </div>
                            </div>
                            <span className="rounded-full border border-[var(--line-2)] bg-[var(--panel-2)] px-2.5 py-1 text-[11px] font-medium text-slate-400">
                                {isAdmin ? "Admin upload" : "No account needed"}
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className="flex flex-col gap-1.5">
                                <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Meme name
                                    <span className="text-[10px] font-medium normal-case tracking-normal text-rose-300/80">Required</span>
                                </span>
                                <input
                                    type="text"
                                    required
                                    maxLength={100}
                                    value={name}
                                    onChange={(event) => setName(event.target.value)}
                                    placeholder="e.g. Shadow Domain"
                                    className={FIELD_CLASS}
                                />
                            </label>

                            {isAdmin ? (
                                <label className="flex flex-col gap-1.5">
                                    <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Tags
                                        <span className="text-[10px] font-medium normal-case tracking-normal text-slate-500">Optional · comma separated</span>
                                    </span>
                                    <input
                                        type="text"
                                        value={tags}
                                        onChange={(event) => setTags(event.target.value)}
                                        placeholder="anime, jjk, reaction"
                                        className={FIELD_CLASS}
                                    />
                                </label>
                            ) : (
                                <>
                                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                                        <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            Description
                                            <span className="text-[10px] font-medium normal-case tracking-normal text-slate-500">
                                                Optional · {description.length}/300
                                            </span>
                                        </span>
                                        <textarea
                                            rows={2}
                                            maxLength={300}
                                            value={description}
                                            onChange={(event) => setDescription(event.target.value)}
                                            placeholder="What's the joke or context?"
                                            className={FIELD_CLASS + " !min-h-[76px] !leading-normal"}
                                        />
                                    </label>

                                    <label className="flex flex-col gap-1.5">
                                        <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            Your name
                                            <span className="text-[10px] font-medium normal-case tracking-normal text-slate-500">Optional · Anonymous if blank</span>
                                        </span>
                                        <input
                                            type="text"
                                            maxLength={60}
                                            value={creatorName}
                                            onChange={(event) => setCreatorName(event.target.value)}
                                            placeholder="Your display name"
                                            className={FIELD_CLASS}
                                        />
                                    </label>

                                    <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-2">
                                        <label className="flex flex-col gap-1.5">
                                            <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                Instagram
                                                <span className="text-[10px] font-medium normal-case tracking-normal text-slate-500">Optional</span>
                                            </span>
                                            <input
                                                type="text"
                                                maxLength={120}
                                                value={instagram}
                                                onChange={(event) => setInstagram(event.target.value)}
                                                placeholder="@handle"
                                                className={FIELD_CLASS}
                                            />
                                        </label>

                                        <label className="flex flex-col gap-1.5">
                                            <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                TikTok
                                                <span className="text-[10px] font-medium normal-case tracking-normal text-slate-500">Optional</span>
                                            </span>
                                            <input
                                                type="text"
                                                maxLength={120}
                                                value={tiktok}
                                                onChange={(event) => setTiktok(event.target.value)}
                                                placeholder="@handle"
                                                className={FIELD_CLASS}
                                            />
                                        </label>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="mt-6 flex flex-col gap-3 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0 flex-1">
                                {error && (
                                    <p role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                                        {error}
                                    </p>
                                )}
                                {success && (
                                    <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-200">
                                        <p>{success}</p>
                                        {!isAdmin && publishedSlug && (
                                            <Link
                                                className="mt-1 inline-flex items-center gap-1 font-semibold text-cyan-300 underline decoration-cyan-400/50 underline-offset-2 hover:text-cyan-200"
                                                to={templatePath(publishedSlug)}
                                            >
                                                View your template <ArrowRight size={13} aria-hidden="true" />
                                            </Link>
                                        )}
                                    </div>
                                )}
                                {!error && !success && (
                                    <p className="text-xs text-slate-500">
                                        {isAdmin
                                            ? "Uploaded memes appear in the library right away."
                                            : "Your meme gets its own shareable template page."}
                                    </p>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={isLoading || !S.layers.length}
                                className="!inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4a78ff] to-[#38d6ff] px-5 py-2.5 !text-sm !font-bold !text-[#031018] shadow-[0_8px_24px_rgba(56,214,255,.22)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                <Upload size={16} aria-hidden="true" />
                                {isLoading
                                    ? (isAdmin ? "Uploading meme…" : "Publishing meme…")
                                    : (isAdmin ? "Upload meme" : "Publish meme")}
                            </button>
                        </div>
                    </section>
                </form>

                {!isAdmin && (
                    <div className="pb-6">
                        <EditorFooter />
                    </div>
                )}
            </main>
        </div>
    );
};

export default TemplateUploadForm;
