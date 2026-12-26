/* Build-time SEO assets: one sitemap.xml + lightweight static HTML for template pages.
   Uses the existing TEMPLATES array and the public GET /memes/templates endpoint. */
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { resolve, basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
    HOME_META, SITE_ORIGIN, buildPrerenderDocument, escapeXml,
    getRelatedTemplates, getTemplateSeoMeta, normalizeDbTemplates,
    renderHomeSeoHtml, renderTemplateSeoHtml, templatePath,
} from "../src/lib/seo/seoMeta.js";

const here = fileURLToPath(new URL(".", import.meta.url));
const CLIENT_ROOT = resolve(here, "..");

async function readEnvApiUrl() {
    if (process.env.VITE_API_URL) return process.env.VITE_API_URL;
    for (const file of [".env.local", ".env"]) {
        try {
            const text = await readFile(join(CLIENT_ROOT, file), "utf8");
            const match = text.match(/^\s*VITE_API_URL\s*=\s*(.+)\s*$/m);
            if (match) return match[1].trim().replace(/^["']|["']$/g, "");
        } catch {
            // missing env file is fine
        }
    }
    return "";
}

/* Import TEMPLATES without Vite's image loader by stubbing the static asset imports. */
async function loadBuiltinTemplates() {
    const source = await readFile(join(CLIENT_ROOT, "src/data/memeTemplates.js"), "utf8");
    const stubbed = source.replace(
        /^[ \t]*import[ \t]+(\w+)[ \t]+from[ \t]+["'][^"']+\.(?:png|jpe?g|webp|svg)["'];?[ \t]*\r?$/gm,
        'const $1 = "$1.png";'
    );
    const mod = await import(`data:text/javascript;charset=utf-8,${encodeURIComponent(stubbed)}`);
    if (!Array.isArray(mod.TEMPLATES)) throw new Error("Could not load TEMPLATES from memeTemplates.js");
    return mod.TEMPLATES;
}

async function fetchUploadedTemplates(apiBase) {
    const base = process.env.SITEMAP_API_URL || apiBase;
    if (!base) {
        console.warn("[rexedup-seo] VITE_API_URL is not set; skipping uploaded templates in sitemap.");
        return [];
    }
    const endpoint = `${base.replace(/\/+$/, "")}/memes/templates`;
    try {
        const response = await fetch(endpoint, {
            headers: { Accept: "application/json" },
            signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const payload = await response.json();
        const list = Array.isArray(payload?.data) ? payload.data : [];
        console.info(`[rexedup-seo] Fetched ${list.length} uploaded template(s) from ${endpoint}`);
        return list;
    } catch (error) {
        console.warn(`[rexedup-seo] Could not reach ${endpoint} (${error?.message || "unavailable"}). Generating sitemap with built-in templates only.`);
        return [];
    }
}

/* Map source image names (megumiBackground.png) to Vite's emitted /assets/megumiBackground-HASH.png. */
async function buildAssetMap(distDir) {
    const assetDir = join(distDir, "assets");
    const map = new Map();
    try {
        for (const file of await readdir(assetDir)) {
            const base = basename(file, extname(file));
            const clean = base.replace(/-[A-Za-z0-9_-]{8,}$/, "");
            map.set(clean, `/assets/${file}`);
            map.set(base, `/assets/${file}`);
        }
    } catch {
        // no assets directory
    }
    return map;
}

function withResolvedImages(template, assetMap) {
    if (template.isDbTemplate || !template.image) return template;
    const key = basename(String(template.image), extname(String(template.image)));
    const resolved = assetMap.get(key);
    return resolved ? { ...template, image: resolved } : template;
}

function buildSitemapXml(entries) {
    const seen = new Set();
    const urls = [];
    for (const entry of entries) {
        const loc = escapeXml(entry.url);
        if (seen.has(loc)) continue;
        seen.add(loc);
        const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(entry.lastmod || "") ? `\n    <lastmod>${entry.lastmod}</lastmod>` : "";
        urls.push(`  <url>\n    <loc>${loc}</loc>${lastmod}\n  </url>`);
    }
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export async function generateSeoAssets(distDir) {
    const builtins = await loadBuiltinTemplates();
    const apiBase = await readEnvApiUrl();
    const uploadedRaw = await fetchUploadedTemplates(apiBase);
    const reserved = new Set(builtins.map((t) => t.slug));
    const uploaded = normalizeDbTemplates(uploadedRaw, reserved);
    const assetMap = await buildAssetMap(distDir);

    const builtinResolved = builtins.map((t) => withResolvedImages(t, assetMap));
    const allTemplates = [...builtinResolved, ...uploaded];

    const sitemap = buildSitemapXml([
        { url: `${SITE_ORIGIN}/` },
        ...allTemplates.map((t) => ({ url: t.url || `${SITE_ORIGIN}${templatePath(t.slug)}`, lastmod: t.lastmod })),
    ]);

    await writeFile(join(CLIENT_ROOT, "public/sitemap.xml"), sitemap, "utf8");
    await writeFile(join(distDir, "sitemap.xml"), sitemap, "utf8");

    // Lightweight prerender: static SEO HTML inside #root (React replaces it on mount)
    // plus unique head metadata in the generated HTML files.
    try {
        const baseHtml = await readFile(join(distDir, "index.html"), "utf8");
        await writeFile(
            join(distDir, "index.html"),
            buildPrerenderDocument(baseHtml, HOME_META, renderHomeSeoHtml(allTemplates)),
            "utf8"
        );

        for (const template of allTemplates) {
            const meta = getTemplateSeoMeta(template);
            const related = getRelatedTemplates(template, builtinResolved);
            const html = buildPrerenderDocument(baseHtml, meta, renderTemplateSeoHtml(template, related));
            const dir = join(distDir, "template", template.slug);
            await mkdir(dir, { recursive: true });
            await writeFile(join(dir, "index.html"), html, "utf8");
        }
    } catch (error) {
        console.warn(`[rexedup-seo] Prerender skipped: ${error?.message || "unknown error"}`);
    }

    console.info(`[rexedup-seo] Generated sitemap.xml with ${1 + allTemplates.length} URL(s) (${builtins.length} built-in, ${uploaded.length} uploaded).`);
}

export function seoPrerenderPlugin() {
    let distDir = "";
    return {
        name: "rexedup-seo",
        apply: "build",
        configResolved(config) {
            distDir = resolve(config.root, config.build.outDir);
        },
        async closeBundle() {
            await generateSeoAssets(distDir);
        },
    };
}
