import React, { useEffect, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Thumb } from "./EditorPrimitives.jsx";
import { getTemplateSlug, templatePath } from "../../lib/seo/seoMeta";

/** Shared 10-template horizontal scroll strip + 11th "View more" arrow tile. */
export default function QuickTemplateStrip({ templates, bg, onPickTemplate, onOpenPicker }) {
    const stripRef = useRef(null);
    const visible = templates.slice(0, 10);
    const selectedId = bg?.kind === "tpl" ? bg.id : null;

    useEffect(() => {
        const strip = stripRef.current;
        if (!strip) return;
        const handleWheel = (e) => {
            if (strip.scrollWidth <= strip.clientWidth || e.deltaY === 0) return;
            e.preventDefault();
            strip.scrollLeft += e.deltaY;
        };
        strip.addEventListener("wheel", handleWheel, { passive: false });
        return () => strip.removeEventListener("wheel", handleWheel);
    }, [visible.length]);

    return (
        <div className="strip" role="list" ref={stripRef}>
            {visible.map((t) => (
                <div className="tpl-item" key={t.id} role="listitem">
                    <button
                        type="button"
                        className="tpl"
                        title={t.name}
                        aria-pressed={selectedId === t.id}
                        onClick={() => onPickTemplate(t)}
                    >
                        <Thumb t={t} />
                        <span>{t.name}</span>
                    </button>
                    <Link
                        className="tpl-seo-link"
                        to={templatePath(getTemplateSlug(t))}
                        title={`${t.name} template page`}
                        aria-label={`Open ${t.name} template page`}
                    >
                        ↗
                    </Link>
                </div>
            ))}
            <div className="tpl-item" role="listitem">
                <button
                    type="button"
                    className="tpl tpl-more"
                    title="View more templates"
                    aria-label="View more templates"
                    onClick={onOpenPicker}
                >
                    <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                    <b>View more</b>
                </button>
            </div>
        </div>
    );
}
