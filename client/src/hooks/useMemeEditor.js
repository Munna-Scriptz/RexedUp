import { useEffect, useReducer, useRef, useState } from "react";
import { DEFAULT_TEXT_POSITIONS, FONTS, TEMPLATES } from "../data/memeTemplates.js";
import { encodeGIF } from "../lib/meme/gifEncoder.js";
import { loadFont, loadTemplateImage, newLayer, renderScene } from "../lib/meme/canvasEngine.js";

const LOOK_KEYS = new Set(["style", "color", "font", "glow", "strength", "strokeColor", "strokeOpacity", "strokeWidth", "highlightLast", "size"]);
const TEXT_CONFIG_KEYS = ["style", "font", "color", "glow", "strength", "strokeColor", "strokeOpacity", "strokeWidth", "size", "opacity", "spacing", "align", "allCaps", "shrinkAbove", "fit", "highlightLast"];

/** Canvas engine state and editor callbacks. UI sections consume these via props. */
export default function useMemeEditor({ initialTemplateId, startBlank = false } = {}) {
    const [, force] = useReducer((n) => n + 1, 0);
    const cvRef = useRef(null), txtRef = useRef(null), mobileTxtRef = useRef(null), fileRef = useRef(null);
    const [over, setOver] = useState(false);
    const [toastMsg, setToastMsg] = useState("");
    const [toastOn, setToastOn] = useState(false);
    const [result, setResult] = useState(null);
    const [prog, setProg] = useState(null);
    const [canvasLoading, setCanvasLoading] = useState(true);

    // Mutable engine state lives in a ref; React re-renders the controls via force().
    const R = useRef(null);
    if (!R.current) {
        const S = {
            layers: [], sel: null, nextId: 1,
            fx: { brightness: 0, contrast: 0, saturation: 0, blur: 0, dim: 0, vignette: 0 },
            bg: startBlank ? { kind: "blank", id: null, img: null } : { kind: "tpl", id: initialTemplateId || "shadow", img: null },
            gifW: 480, dirty: false, guides: { x: false, y: false }, showOverlay: false,
            activeLook: startBlank ? null : (initialTemplateId || TEMPLATES[0].id),
        };
        if (!startBlank) {
            const initialTemplate = TEMPLATES.find((t) => t.id === S.bg.id) || TEMPLATES[0];
            const first = newLayer(S, { text: initialTemplate.text, ...initialTemplate.look });
            S.layers.push(first);
        }
        R.current = { S, base: null, fin: null, ctx: null, raf: 0, queued: false, exporting: false, busy: false, ptrs: {}, dragging: false, lastP: null, pinch: null, fxQ: false, toastT: 0, resUrl: null, resBlob: null, lastTap: null, tapCandidate: null, baseLoadId: 0 };
    }
    const r = R.current, S = r.S;
    const cur = () => S.layers.find((l) => l.id === S.sel) || null;
    const L = cur();
    const dis = !L;

    /* ----- draw loop ----- */
    const redraw = () => { if (r.queued) return; r.queued = true; r.raf = requestAnimationFrame(frame); };
    const frame = () => {
        r.queued = false;
        const cv = cvRef.current;
        if (r.exporting || !cv || !r.ctx) return;
        renderScene(r.ctx, cv.width, cv.height, { ui: true }, S, r.fin);
        force();
    };
    const sync = () => { force(); redraw(); };

    /* ----- background + picture fx ----- */
    const applyFx = () => {
        const cv = cvRef.current; if (!cv) return;
        const w = r.base.width, h = r.base.height, fx = S.fx;
        if (r.fin.width !== w || r.fin.height !== h) { r.fin.width = w; r.fin.height = h; }
        const c = r.fin.getContext("2d", { willReadFrequently: true });
        c.clearRect(0, 0, w, h); c.save();
        if (fx.blur > 0 && typeof c.filter === "string") c.filter = "blur(" + (fx.blur * w / 1280) + "px)";
        c.drawImage(r.base, 0, 0); c.restore();
        if (fx.brightness || fx.contrast || fx.saturation) {
            const id = c.getImageData(0, 0, w, h), d = id.data;
            const b = fx.brightness * 2.55, k = fx.contrast / 100 + 1, s = fx.saturation / 100 + 1;
            for (let i = 0; i < d.length; i += 4) {
                let rr = d[i], g = d[i + 1], bl = d[i + 2];
                const l = .299 * rr + .587 * g + .114 * bl;
                rr = l + (rr - l) * s; g = l + (g - l) * s; bl = l + (bl - l) * s;
                d[i] = (rr - 128) * k + 128 + b; d[i + 1] = (g - 128) * k + 128 + b; d[i + 2] = (bl - 128) * k + 128 + b;
            }
            c.putImageData(id, 0, 0);
        }
        if (fx.dim) { c.fillStyle = "rgba(0,0,0," + fx.dim / 100 + ")"; c.fillRect(0, 0, w, h); }
        if (fx.vignette) {
            const vg = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .25, w / 2, h / 2, Math.hypot(w, h) * .55);
            vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0," + (fx.vignette / 100) * .9 + ")");
            c.fillStyle = vg; c.fillRect(0, 0, w, h);
        }
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        redraw();
    };
    const queueFx = () => { if (r.fxQ) return; r.fxQ = true; requestAnimationFrame(() => { r.fxQ = false; applyFx(); }); };
    const onFxChange = (k, v) => { S.fx[k] = v; sync(); queueFx(); };
    const onResetFx = () => {
        Object.keys(S.fx).forEach((k) => { S.fx[k] = 0; });
        sync(); applyFx();
    };
    const rebuildBase = async () => {
        const loadId = ++r.baseLoadId;
        setCanvasLoading(true);
        let w, h;
        if (S.bg.kind === "blank") {
            w = 1024; h = 576;
            r.base.width = w; r.base.height = h;
            r.base.getContext("2d").clearRect(0, 0, w, h);
            applyFx();
            if (loadId === r.baseLoadId) setCanvasLoading(false);
            return;
        }
        if (S.bg.kind === "img" && S.bg.img) {
            const im = S.bg.img, sc = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight));
            w = Math.max(2, Math.round(im.naturalWidth * sc)); h = Math.max(2, Math.round(im.naturalHeight * sc));
            r.base.width = w; r.base.height = h; r.base.getContext("2d").drawImage(im, 0, 0, w, h);
        } else {
            const t = TEMPLATES.find((x) => x.id === S.bg.id);
            const imageSrc = S.bg.image || t?.image;
            if (!imageSrc) {
                toast("Template image is unavailable.");
                if (loadId === r.baseLoadId) setCanvasLoading(false);
                return;
            }
            let image;
            try {
                image = await loadTemplateImage(imageSrc);
            } catch {
                if (loadId === r.baseLoadId) {
                    toast("Template image could not be loaded.");
                    setCanvasLoading(false);
                }
                return;
            }
            if (loadId !== r.baseLoadId || S.bg.kind !== "tpl" || (S.bg.id !== t?.id && S.bg.image !== imageSrc)) return;
            const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
            w = Math.max(2, Math.round(image.naturalWidth * scale));
            h = Math.max(2, Math.round(image.naturalHeight * scale));
            r.base.width = w; r.base.height = h;
            r.base.getContext("2d").drawImage(image, 0, 0, w, h);
        }
        applyFx();
        if (loadId === r.baseLoadId) setCanvasLoading(false);
    };

    /* ----- toast / results / export ----- */
    const toast = (msg) => { setToastMsg(msg); setToastOn(true); clearTimeout(r.toastT); r.toastT = setTimeout(() => setToastOn(false), 2600); };
    const closeResult = () => { if (r.resUrl) { URL.revokeObjectURL(r.resUrl); r.resUrl = null; } r.resBlob = null; setResult(null); };
    const openResult = (blob, name, meta) => {
        if (r.resUrl) URL.revokeObjectURL(r.resUrl);
        r.resUrl = URL.createObjectURL(blob); r.resBlob = blob;
        setResult({ url: r.resUrl, name, blob, meta: meta || (name + " · " + (blob.size / 1024).toFixed(0) + " KB") });
    };
    /* Text-free background (picture + adjustments only) for publishing an editable template. */
    const cleanImageDataUrl = (type = "image/jpeg", quality = 0.9) => {
        if (!r.fin || !r.fin.width || !r.fin.height) return "";
        return r.fin.toDataURL(type, quality);
    };
    const stillBlob = () => {
        const cv = cvRef.current, c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
        renderScene(c.getContext("2d"), c.width, c.height, { ui: false }, S, r.fin);
        return new Promise((res) => c.toBlob(res, "image/png"));
    };
    const saveBlob = (blob, name, quiet) => {
        const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        if (!quiet) { toast("Download started. If nothing happens, press and hold the preview image."); openResult(blob, name); }
    };
    const copyBlob = async (blob) => {
        try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); toast("Image copied to clipboard"); return true; }
        catch {
            toast("Copying is blocked here. Use Save, or press and hold the image.");
            return false;
        }
    };
    const makeGIF = async (onDone) => {
        if (r.busy) return; r.busy = true; setProg(2); r.exporting = true;
        try {
            const cv = cvRef.current, W0 = cv.width, H0 = cv.height, tw = Math.min(S.gifW, W0), th = Math.round(H0 * tw / W0);
            const n = 1, oc = document.createElement("canvas"); oc.width = tw; oc.height = th;
            const oc2 = oc.getContext("2d", { willReadFrequently: true }), frames = [];
            for (let i = 0; i < n; i++) {
                renderScene(oc2, tw, th, { ui: false }, S, r.fin);
                frames.push(oc2.getImageData(0, 0, tw, th).data); setProg(5 + 35 * (i + 1) / n);
                if (i % 3 === 2) await new Promise((res) => setTimeout(res, 0));
            }
            const bytes = await encodeGIF(frames, tw, th, 5, (p) => setProg(40 + 60 * p));
            const blob = new Blob([bytes], { type: "image/gif" });
            onDone?.();
            openResult(blob, "meme-" + Date.now() + ".gif", tw + "×" + th + " · " + n + " frame" + (n > 1 ? "s" : "") + " · " + (blob.size / 1024).toFixed(0) + " KB");
        } catch {
            toast("GIF export failed. Try a smaller width.");
        }
        r.exporting = false; r.busy = false; setProg(null); redraw();
    };

    /* ----- layers ----- */
    const ensureTarget = () => {
        if (!cur() && S.layers.length) { S.sel = S.layers[0].id; S.showOverlay = true; }
        return cur();
    };
    const setL = (k, v) => {
        const l = ensureTarget();
        if (l) { l[k] = v; if (LOOK_KEYS.has(k)) S.activeLook = null; sync(); }
    };
    const selectLayer = (id) => { S.sel = id; S.showOverlay = !!id; sync(); };
    const resizeSelected = (factor, baseSize) => {
        const c = cur(); if (!c) return;
        c.size = Math.max(3, Math.min(40, baseSize * factor));
        S.dirty = true; sync();
    };
    const focusTextEditor = () => {
        const editor = window.matchMedia("(max-width: 680px)").matches ? mobileTxtRef.current : txtRef.current;
        if (!editor) return;
        editor.focus();
        editor.setSelectionRange(editor.value.length, editor.value.length);
    };
    const addLayer = () => {
        /* New text inherits the current text's configuration, with a fresh default position. */
        const source = cur() || S.layers[S.layers.length - 1] || null;
        const config = {};
        if (source) {
            for (const k of TEXT_CONFIG_KEYS) {
                if (source[k] !== undefined) config[k] = source[k];
            }
        }
        const l = newLayer(S, {
            text: "New text",
            style: "plain", font: "Inter", color: "#ffffff", glow: "#06b6d4", strength: 80,
            strokeColor: "#000000", strokeOpacity: 100, strokeWidth: 0,
            size: 14, opacity: 100, spacing: 0, rot: 0, align: "center",
            allCaps: false, shrinkAbove: false, fit: false, highlightLast: null,
            ...config,
        });
        S.layers.push(l); S.sel = l.id; S.showOverlay = true; S.dirty = true; sync();
        loadFont(l.font, redraw);
        setTimeout(() => {
            const ed = window.matchMedia("(max-width: 680px)").matches ? mobileTxtRef.current : txtRef.current;
            if (ed) { ed.focus(); ed.select(); }
        }, 0);
    };
    const deleteLayer = (id) => {
        const target = id != null ? S.layers.find((l) => l.id === id) : cur();
        if (!target) return;
        S.layers = S.layers.filter((x) => x !== target);
        if (S.sel === target.id) {
            const next = S.layers.length ? S.layers[S.layers.length - 1] : null;
            S.sel = next ? next.id : null; S.showOverlay = !!next;
        }
        sync();
    };
    const place = (p) => {
        const c = ensureTarget(); if (!c) return;
        if (p === "top") c.y = .14; else if (p === "middle") c.y = .5; else if (p === "bottom") c.y = .84; else c.x = .5;
        sync();
    };
    const resetPosition = () => {
        const c = ensureTarget(); if (!c) return;
        const index = S.layers.indexOf(c);
        const template = TEMPLATES.find((t) => t.id === S.bg.id);
        const positions = template && template.textPositions;
        const position = (positions && positions[index]) || DEFAULT_TEXT_POSITIONS[index % DEFAULT_TEXT_POSITIONS.length];
        c.x = position.x; c.y = position.y; c.rot = 0;
        sync();
    };
    const applyLook = (look, lookId = null) => {
        const c = ensureTarget(); if (!c) return;
        for (const k in look) c[k] = look[k];
        S.activeLook = lookId;
        loadFont(c.font, redraw); sync();
    };

    /* ----- templates ----- */
    const pickTemplate = (t) => {
        S.bg = { kind: "tpl", id: t.id, image: t.image, img: null };
        S.layers = [];
        for (const [index, entry] of (t.texts || [t.text]).entries()) {
            const settings = typeof entry === "object" && entry !== null ? entry : {};
            const text = typeof entry === "string" ? entry : entry.text;
            const position = t.textPositions?.[index] || DEFAULT_TEXT_POSITIONS[index % DEFAULT_TEXT_POSITIONS.length];
            const layer = newLayer(S, {
                ...t.look,
                ...settings,
                text,
                size: typeof entry === "string" ? (t.size ?? 14) : (entry.size ?? t.size ?? 14),
                color: typeof entry === "string" ? t.look.color : (entry.color ?? t.look.color),
                allCaps: settings.allCaps ?? t.allCaps,
                shrinkAbove: settings.shrinkAbove ?? t.shrinkAbove,
                fit: settings.fit ?? t.fit ?? true,
                align: settings.align ?? t.textAlignment,
                x: typeof entry === "string" ? position.x : (entry.x ?? position.x),
                y: typeof entry === "string" ? position.y : (entry.y ?? position.y),
            });
            S.layers.push(layer);
            loadFont(layer.font, redraw);
        }
        S.sel = null;
        S.showOverlay = false;
        S.dirty = false;
        S.activeLook = TEMPLATES.some((x) => x.id === t.id) ? t.id : null;
        rebuildBase(); force();
    };
    const loadImageFile = (file) => {
        if (!file || !/^image\//.test(file.type)) { toast("That file is not an image."); return; }
        const loadId = ++r.baseLoadId;
        setCanvasLoading(true);
        const url = URL.createObjectURL(file), im = new Image();
        im.onload = () => {
            if (loadId !== r.baseLoadId) return;
            S.bg = { kind: "img", id: "custom", img: im }; rebuildBase(); force(); toast("Image loaded");
        };
        im.onerror = () => {
            if (loadId !== r.baseLoadId) return;
            toast("Could not read that image. Try a PNG or JPG."); setCanvasLoading(false);
        };
        im.src = url;
    };

    /* ----- pointer interaction ----- */
    const pt = (e) => { const b = cvRef.current.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, cx: e.clientX, cy: e.clientY }; };
    const hit = (p) => {
        const cv = cvRef.current, px = p.x * cv.width, py = p.y * cv.height;
        for (let i = S.layers.length - 1; i >= 0; i--) {
            const l = S.layers[i], b = l._b; if (!b) continue;
            const a = -b.rot * Math.PI / 180, dx = px - b.cx, dy = py - b.cy;
            const lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), pad = cv.width * .015;
            if (Math.abs(lx) <= b.w / 2 + pad && Math.abs(ly) <= b.h / 2 + pad) return l;
        }
        return null;
    };
    const onDown = (e) => {
        e.preventDefault();
        const p = pt(e);
        const h = hit(p);
        if (!h) {
            S.sel = null; S.showOverlay = false; sync();
            return;
        }
        const now = Date.now();
        const lastTap = r.lastTap;
        if (e.pointerType === "touch" && h && lastTap && lastTap.layerId === h.id && now - lastTap.time < 400 && Math.hypot(p.cx - lastTap.x, p.cy - lastTap.y) < 32) {
            r.lastTap = null;
            if (h.id !== S.sel) selectLayer(h.id);
            focusTextEditor();
            return;
        }
        r.tapCandidate = e.pointerType === "touch" && h ? { pointerId: e.pointerId, layerId: h.id, x: p.cx, y: p.cy } : null;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        S.showOverlay = true;
        redraw();
        r.ptrs[e.pointerId] = p;
        const n = Object.keys(r.ptrs).length;
        if (n === 1) {
            if (h && h.id !== S.sel) selectLayer(h.id);
            r.dragging = true; r.lastP = p; e.currentTarget.classList.add("dragging");
        } else if (n === 2) {
            const c = cur(), k = Object.keys(r.ptrs), a = r.ptrs[k[0]], b = r.ptrs[k[1]];
            if (c) r.pinch = { d: Math.hypot(a.cx - b.cx, a.cy - b.cy) || 1, a: Math.atan2(b.cy - a.cy, b.cx - a.cx), size: c.size, rot: c.rot };
            r.dragging = false;
        }
    };
    const onMove = (e) => {
        if (!r.ptrs[e.pointerId]) return;
        r.ptrs[e.pointerId] = pt(e);
        if (r.tapCandidate && r.tapCandidate.pointerId === e.pointerId &&
            Math.hypot(r.ptrs[e.pointerId].cx - r.tapCandidate.x, r.ptrs[e.pointerId].cy - r.tapCandidate.y) > 12) {
            r.tapCandidate = null;
            r.lastTap = null;
        }
        const c = cur(); if (!c) return;
        if (Object.keys(r.ptrs).length >= 2 && r.pinch) {
            const k = Object.keys(r.ptrs), a = r.ptrs[k[0]], b = r.ptrs[k[1]];
            const d = Math.hypot(a.cx - b.cx, a.cy - b.cy), ang = Math.atan2(b.cy - a.cy, b.cx - a.cx);
            c.size = Math.max(3, Math.min(40, r.pinch.size * d / r.pinch.d));
            let rr = r.pinch.rot + (ang - r.pinch.a) * 180 / Math.PI; rr = ((rr + 540) % 360) - 180; c.rot = Math.round(rr);
            sync(); return;
        }
        if (!r.dragging) return;
        const p = r.ptrs[e.pointerId];
        c.x += p.x - r.lastP.x; c.y += p.y - r.lastP.y; r.lastP = p;
        c.x = Math.max(0, Math.min(1, c.x)); c.y = Math.max(0, Math.min(1, c.y));
        const sx = Math.abs(c.x - .5) < .015, sy = Math.abs(c.y - .5) < .015;
        S.guides.x = sx; S.guides.y = sy; if (sx) c.x = .5; if (sy) c.y = .5;
        S.dirty = true; redraw();
    };
    const onUp = (e) => {
        if (r.tapCandidate && r.tapCandidate.pointerId === e.pointerId) {
            if (e.type === "pointerup") {
                r.lastTap = { ...r.tapCandidate, time: Date.now() };
            }
            r.tapCandidate = null;
        }
        delete r.ptrs[e.pointerId];
        const n = Object.keys(r.ptrs).length;
        if (n < 2) r.pinch = null;
        if (n === 0) { r.dragging = false; e.currentTarget.classList.remove("dragging"); S.guides = { x: false, y: false }; redraw(); }
        else if (n === 1) { r.lastTap = null; r.tapCandidate = null; r.lastP = r.ptrs[Object.keys(r.ptrs)[0]]; r.dragging = true; }
    };

    /* ----- boot ----- */
    useEffect(() => {
        r.base = document.createElement("canvas"); r.fin = document.createElement("canvas");
        r.ctx = cvRef.current.getContext("2d");
        FONTS.forEach((f) => loadFont(f[0], redraw));
        rebuildBase(); force();
        const onVis = () => { if (!document.hidden) redraw(); };
        const onPaste = (e) => {
            const items = e.clipboardData && e.clipboardData.items; if (!items) return;
            for (let i = 0; i < items.length; i++) if (items[i].type.indexOf("image") === 0) { loadImageFile(items[i].getAsFile()); e.preventDefault(); break; }
        };
        const onEsc = (e) => { if (e.key === "Escape" && r.resUrl) closeResult(); };
        /* Clicking anywhere outside the canvas and editor controls clears selection. */
        const onOutsideDown = (e) => {
            const t = e.target;
            if (!(t instanceof Element)) return;
            if (t.closest("canvas.cv, .selection-controls, .panel, .modal, input, textarea, button, select, a, label")) return;
            if (S.sel !== null || S.showOverlay) {
                S.sel = null; S.showOverlay = false; S.guides = { x: false, y: false }; sync();
            }
        };
        document.addEventListener("visibilitychange", onVis);
        document.addEventListener("paste", onPaste);
        document.addEventListener("keydown", onEsc);
        document.addEventListener("pointerdown", onOutsideDown);
        return () => {
            cancelAnimationFrame(r.raf); r.queued = false;
            document.removeEventListener("visibilitychange", onVis);
            document.removeEventListener("paste", onPaste);
            document.removeEventListener("keydown", onEsc);
            document.removeEventListener("pointerdown", onOutsideDown);
            clearTimeout(r.toastT);
            if (r.resUrl) URL.revokeObjectURL(r.resUrl);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const dropProps = {
        onDragOver: (e) => { e.preventDefault(); setOver(true); },
        onDragLeave: () => setOver(false),
        onDrop: (e) => { e.preventDefault(); setOver(false); if (e.dataTransfer.files && e.dataTransfer.files[0]) loadImageFile(e.dataTransfer.files[0]); },
    };

    return {
        cvRef, txtRef, mobileTxtRef, fileRef, S, L, dis, cur, over, dropProps,
        canvasLoading, prog, result, closeResult, openResult, toastMsg, toastOn,
        cleanImageDataUrl, stillBlob, saveBlob, copyBlob, makeGIF,
        sync, redraw, force, applyFx, queueFx, onFxChange, onResetFx,
        setL, selectLayer, resizeSelected, focusTextEditor, addLayer, deleteLayer, place, resetPosition, applyLook,
        pickTemplate, loadImageFile, onDown, onMove, onUp,
    };
}
