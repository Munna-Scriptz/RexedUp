import React from "react";
import { Link, useParams } from "react-router";
import Navbar from "../components/common/Navbar.jsx";
import EditorFooter from "../components/meme/EditorFooter.jsx";
import { TemplateNotFound, TemplateSeoContent } from "../components/seo/SeoContent.jsx";
import useSeoMeta from "../hooks/useSeoMeta";
import usePublicTemplates from "../hooks/usePublicTemplates";
import {
    NOT_FOUND_META, getRelatedTemplates, getTemplateSeoMeta,
} from "../lib/seo/seoMeta";
import "../styles/memeEditor.css";

/** Dedicated static-style template preview page — no editor on this route. */
export default function TemplatePage() {
    const { slug } = useParams();
    const { builtinTemplates, allTemplates, isLoading } = usePublicTemplates();
    const template = slug
        ? allTemplates.find((t) => t.slug === slug)
        : null;
    const related = template ? getRelatedTemplates(template, builtinTemplates) : [];
    const waiting = !!slug && !template && isLoading;

    useSeoMeta(template ? getTemplateSeoMeta(template) : NOT_FOUND_META);

    if (waiting) {
        return (
            <div className="mms">
                <Navbar />
                <main className="wrap flex min-h-[50vh] items-center justify-center">
                    <span className="text-sm text-slate-400">Loading template…</span>
                </main>
            </div>
        );
    }

    if (!template) return <TemplateNotFound />;

    return (
        <div className="mms">
            <Navbar />
            <main className="wrap">
                <div className="mx-auto max-w-4xl pt-6">
                    <Link
                        to="/"
                        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                    >
                        ← Back to meme generator
                    </Link>

                    <TemplateSeoContent template={template} related={related} />

                    <EditorFooter />
                </div>
            </main>
        </div>
    );
}
