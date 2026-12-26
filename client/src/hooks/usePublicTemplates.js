import { useMemo } from "react";
import { useGetMemeTemplatesQuery } from "../api";
import { TEMPLATES } from "../data/memeTemplates";
import { normalizeDbTemplates } from "../lib/seo/seoMeta";

/** Built-in templates plus eligible public uploaded templates, with stable slugs. */
export default function usePublicTemplates() {
    const { data, isLoading, isError } = useGetMemeTemplatesQuery();
    const reserved = useMemo(() => new Set(TEMPLATES.map((t) => t.slug)), []);
    const dbTemplates = useMemo(() => normalizeDbTemplates(data, reserved), [data, reserved]);
    const allTemplates = useMemo(() => [...TEMPLATES, ...dbTemplates], [dbTemplates]);

    return { builtinTemplates: TEMPLATES, dbTemplates, allTemplates, isLoading, isError };
}
