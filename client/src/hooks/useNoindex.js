import { useEffect } from "react";
import { setRobotsDirective } from "../lib/seo/seoMeta";

/** Keeps private admin routes out of search results without changing admin behavior. */
export default function useNoindex() {
    useEffect(() => {
        const previousTitle = document.title;
        const previousRobots = document.head.querySelector('meta[name="robots"]')?.getAttribute("content") || "index, follow";
        const previousCanonical = document.head.querySelector('link[rel="canonical"]')?.getAttribute("href");
        document.title = "Admin Studio | RexedUp";
        setRobotsDirective("noindex, nofollow");
        const canonical = document.head.querySelector('link[rel="canonical"]');
        if (canonical) canonical.setAttribute("href", "https://rexedup.vercel.app/admin");
        return () => {
            document.title = previousTitle;
            setRobotsDirective(previousRobots);
            if (canonical && previousCanonical) canonical.setAttribute("href", previousCanonical);
        };
    }, []);
}
