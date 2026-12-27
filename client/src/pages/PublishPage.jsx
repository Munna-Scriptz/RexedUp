import React from "react";
import Navbar from "../components/common/Navbar.jsx";
import EditorFooter from "../components/meme/EditorFooter.jsx";
import TemplateUploadForm from "../components/meme/TemplateUploadForm.jsx";
import useSeoMeta from "../hooks/useSeoMeta";
import { PUBLISH_META } from "../lib/seo/seoMeta";
import "../styles/memeEditor.css";

/** Public meme publishing page — shares the upload canvas with /admin/upload. */
export default function PublishPage() {
    useSeoMeta(PUBLISH_META);

    return (
        <div className="mms">
            <Navbar />
            <TemplateUploadForm mode="publish" />
            <main className="wrap pb-6">
                <EditorFooter />
            </main>
        </div>
    );
}
