import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { loadFont } from "../lib/meme/canvasEngine.js";
import Navbar from "../components/common/Navbar.jsx";
import CanvasStage from "../components/meme/CanvasStage.jsx";
import EditorPanel from "../components/meme/EditorPanel.jsx";
import EditorFooter from "../components/meme/EditorFooter.jsx";
import TemplatePickerModal from "../components/modals/TemplatePickerModal.jsx";
import GifModal from "../components/modals/GifModal.jsx";
import ResultModal from "../components/modals/ResultModal.jsx";
import { HomeSeoContent } from "../components/seo/SeoContent.jsx";
import useMemeEditor from "../hooks/useMemeEditor";
import usePublicTemplates from "../hooks/usePublicTemplates";
import useSeoMeta from "../hooks/useSeoMeta";
import { HOME_META } from "../lib/seo/seoMeta";
import "../styles/memeEditor.css";

const TAB_IDS = ["text", "style", "image"];

export default function Home() {
    useSeoMeta(HOME_META);

    const [searchParams] = useSearchParams();
    const templateParam = searchParams.get("template");
    const { builtinTemplates, allTemplates, isLoading: dbLoading } = usePublicTemplates();
    const initialTemplateId = builtinTemplates.find((t) => t.slug === templateParam)?.id || "shadow";
    const editor = useMemeEditor({ initialTemplateId });
    const {
        cvRef, txtRef, mobileTxtRef, fileRef, S, L, dis, cur, over, dropProps,
        canvasLoading, prog, result, closeResult, openResult, toastMsg, toastOn,
        stillBlob, saveBlob, copyBlob, makeGIF,
        sync, redraw, applyFx, queueFx,
        setL, selectLayer, resizeSelected, focusTextEditor, addLayer, deleteLayer, duplicate, place, resetPosition, applyLook,
        pickTemplate, surprise, loadImageFile, onDown, onMove, onUp,
    } = editor;

    const [tab, setTab] = useState("text");
    const [search, setSearch] = useState("");
    const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
    const [gifModalOpen, setGifModalOpen] = useState(false);

    /* ----- open /?template=<slug> from a template page with that template selected ----- */
    useEffect(() => {
        if (!templateParam) return;
        const match = allTemplates.find((t) => t.slug === templateParam);
        if (match) pickTemplate(match);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [templateParam, dbLoading, allTemplates]);

    const onTabKey = (e, i) => {
        const n = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (n) {
            const nx = TAB_IDS[(i + n + TAB_IDS.length) % TAB_IDS.length];
            setTab(nx);
            document.getElementById("mms-tab-" + nx)?.focus();
        }
    };

    const onTextChange = (e) => {
        const c = cur();
        if (c) { c.text = e.target.value; S.dirty = true; sync(); }
    };
    const onSelectFirstText = () => {
        if (!S.sel && S.layers.length) selectLayer(S.layers[0].id);
    };
    const onFontChange = (font) => {
        const c = cur();
        if (c) { c.font = font; loadFont(font, redraw); sync(); }
    };
    const onFxChange = (k, v) => { S.fx[k] = v; sync(); queueFx(); };
    const onResetFx = () => {
        Object.keys(S.fx).forEach((k) => { S.fx[k] = 0; });
        sync(); applyFx();
    };

    return (
        <div className="mms">
            <Navbar surprise={surprise} />

            <main className="wrap">
                <div className="app">
                    <CanvasStage
                        cvRef={cvRef}
                        mobileTxtRef={mobileTxtRef}
                        dropProps={dropProps}
                        canvasLoading={canvasLoading}
                        onDown={onDown}
                        onMove={onMove}
                        onUp={onUp}
                        S={S}
                        L={L}
                        onTextChange={onTextChange}
                        selectLayer={selectLayer}
                        onSelectFirstText={onSelectFirstText}
                        onAddLayer={addLayer}
                        onEditSelected={() => { setTab("text"); setTimeout(() => focusTextEditor(), 0); }}
                        onDeleteLayer={deleteLayer}
                        onResizeSelected={resizeSelected}
                        templates={builtinTemplates}
                        onPickTemplate={pickTemplate}
                        onOpenTemplatePicker={() => setTemplatePickerOpen(true)}
                        onSavePng={async () => saveBlob(await stillBlob(), "meme-" + Date.now() + ".png")}
                        onCopyImage={async () => {
                            const b = await stillBlob();
                            const ok = await copyBlob(b);
                            if (!ok) openResult(b, "meme-" + Date.now() + ".png");
                        }}
                        onOpenGifModal={() => setGifModalOpen(true)}
                        onResetPosition={resetPosition}
                        prog={prog}
                    />

                    <EditorPanel
                        tab={tab}
                        setTab={setTab}
                        onTabKey={onTabKey}
                        templates={builtinTemplates}
                        totalCount={builtinTemplates.length}
                        search={search}
                        onSearch={setSearch}
                        bg={S.bg}
                        onPickTemplate={pickTemplate}
                        onOpenPicker={() => setTemplatePickerOpen(true)}
                        S={S}
                        L={L}
                        dis={dis}
                        over={over}
                        dropProps={dropProps}
                        txtRef={txtRef}
                        fileRef={fileRef}
                        onTextChange={onTextChange}
                        onSelectFirstText={onSelectFirstText}
                        onAddLayer={addLayer}
                        onSelectLayer={selectLayer}
                        onDuplicate={duplicate}
                        onDeleteLayer={deleteLayer}
                        onSetL={setL}
                        onPlace={place}
                        onApplyLook={applyLook}
                        onFontChange={onFontChange}
                        onChooseFile={() => fileRef.current && fileRef.current.click()}
                        onLoadImageFile={loadImageFile}
                        onResetFx={onResetFx}
                        onFxChange={onFxChange}
                    />
                </div>

                <HomeSeoContent templates={allTemplates} />
                <EditorFooter />
            </main>

            {templatePickerOpen && (
                <TemplatePickerModal
                    templates={builtinTemplates}
                    selectedId={S.bg.kind === "tpl" ? S.bg.id : null}
                    onClose={() => setTemplatePickerOpen(false)}
                    onSelect={pickTemplate}
                />
            )}

            {gifModalOpen && (
                <GifModal
                    gifWidth={S.gifW}
                    onGifWidthChange={(w) => { S.gifW = w; sync(); }}
                    onGenerate={() => makeGIF(() => setGifModalOpen(false))}
                    onClose={() => setGifModalOpen(false)}
                    progress={prog}
                    busy={prog !== null}
                />
            )}

            <ResultModal
                result={result}
                onSave={() => saveBlob(result.blob, result.name, true)}
                onCopy={() => copyBlob(result.blob)}
                onClose={closeResult}
            />

            <div className={"toast" + (toastOn ? " show" : "")} role="status" aria-live="polite">{toastMsg}</div>
        </div>
    );
}
