import TemplateUploadForm from "../components/meme/TemplateUploadForm.jsx";
import useSeoMeta from "../hooks/useSeoMeta";
import { PUBLISH_META } from "../lib/seo/seoMeta";

/** Public meme publishing page — shares the full editor with Home and /admin/upload. */
export default function PublishPage() {
    useSeoMeta(PUBLISH_META);
    return <TemplateUploadForm mode="publish" />;
}
