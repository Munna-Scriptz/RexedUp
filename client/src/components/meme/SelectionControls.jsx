import React, { useLayoutEffect, useRef, useState } from "react";
import { Maximize2, Pencil, Trash2 } from "lucide-react";

/** Edit, delete and drag-to-resize buttons anchored to the corners of the selected text outline. */
export default function SelectionControls({ canvasRef, layer, onEdit, onDelete, onResize }) {
    const [spots, setSpots] = useState(null);
    const drag = useRef(null);
    const b = layer?._b;

    // Re-measure after every render because layer._b is mutated by the canvas draw loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useLayoutEffect(() => {
        const cv = canvasRef.current;
        if (!cv || !b || !b.w || !b.h) {
            setSpots(null);
            return;
        }
        const vp = cv.parentElement;
        const sx = cv.clientWidth / cv.width;
        const sy = cv.clientHeight / cv.height;
        const cx = cv.offsetLeft + b.cx * sx;
        const cy = cv.offsetTop + b.cy * sy;
        const hw = b.w * sx / 2;
        const hh = b.h * sy / 2;
        const rad = b.rot * Math.PI / 180;
        const cos = Math.cos(rad), sin = Math.sin(rad);

        const corner = (dx, dy) => ({
            left: Math.max(13, Math.min(vp.clientWidth - 13, cx + dx * cos - dy * sin)),
            top: Math.max(13, Math.min(vp.clientHeight - 13, cy + dx * sin + dy * cos)),
        });
        const edit = corner(-hw, -hh);
        const del = corner(hw, -hh);
        const resize = corner(hw, hh);
        setSpots((prev) => (
            prev && prev.edit.left === edit.left && prev.edit.top === edit.top &&
            prev.del.left === del.left && prev.del.top === del.top &&
            prev.resize.left === resize.left && prev.resize.top === resize.top
                ? prev
                : { edit, del, resize }
        ));
    });

    if (!spots) return null;
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); };

    const onResizeDown = (e) => {
        stop(e);
        const cv = canvasRef.current;
        if (!cv || !b) return;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        const rect = cv.getBoundingClientRect();
        const sx = cv.width / rect.width, sy = cv.height / rect.height;
        const px = (e.clientX - rect.left) * sx, py = (e.clientY - rect.top) * sy;
        drag.current = {
            d0: Math.hypot(px - b.cx, py - b.cy) || 1,
            baseSize: layer.size, cx: b.cx, cy: b.cy,
            rect, sx, sy,
        };
    };
    const onResizeMove = (e) => {
        if (!drag.current) return;
        stop(e);
        const g = drag.current;
        const px = (e.clientX - g.rect.left) * g.sx, py = (e.clientY - g.rect.top) * g.sy;
        onResize(Math.hypot(px - g.cx, py - g.cy) / g.d0, g.baseSize);
    };
    const onResizeUp = (e) => {
        if (!drag.current) return;
        stop(e);
        drag.current = null;
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    };

    return (
        <div className="selection-controls pointer-events-none absolute inset-0 z-20">
            <button
                type="button"
                className="selection-btn selection-edit"
                style={spots.edit}
                onPointerDown={stop}
                onClick={(e) => { stop(e); onEdit(); }}
                aria-label="Edit selected text"
                title="Edit text"
            >
                <Pencil size={13} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
                type="button"
                className="selection-btn selection-delete"
                style={spots.del}
                onPointerDown={stop}
                onClick={(e) => { stop(e); onDelete(); }}
                aria-label="Delete selected text"
                title="Delete text"
            >
                <Trash2 size={13} strokeWidth={2.2} aria-hidden="true" />
            </button>
            <button
                type="button"
                className="selection-btn selection-resize"
                style={spots.resize}
                onPointerDown={onResizeDown}
                onPointerMove={onResizeMove}
                onPointerUp={onResizeUp}
                onPointerCancel={onResizeUp}
                aria-label="Resize selected text"
                title="Drag to resize"
            >
                <Maximize2 size={13} strokeWidth={2.2} aria-hidden="true" />
            </button>
        </div>
    );
}
