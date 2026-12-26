import { useEffect, useMemo } from "react";
import { HOME_META, updateDocumentMeta } from "../lib/seo/seoMeta";

/** Keeps exactly one title, description, canonical, Open Graph and Twitter tag in <head>. */
export default function useSeoMeta(meta) {
    const title = meta?.title || HOME_META.title;
    const description = meta?.description || HOME_META.description;
    const url = meta?.url || HOME_META.url;
    const image = meta?.image || HOME_META.image;
    const imageAlt = meta?.imageAlt || HOME_META.imageAlt;
    const robots = meta?.robots || HOME_META.robots;

    const value = useMemo(
        () => ({ title, description, url, image, imageAlt, robots }),
        [title, description, url, image, imageAlt, robots]
    );
    useEffect(() => {
        updateDocumentMeta(value);
    }, [value]);
}
