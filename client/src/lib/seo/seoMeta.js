/* Pure SEO helpers shared by the React app and the Vite build-time prerenderer.
   No browser-only or Vite-asset imports here so Node can import this module. */

export const SITE_ORIGIN = "https://rexedup.vercel.app";
export const SITE_NAME = "RexedUp";
export const HOME_PATH = "/";
export const HOME_URL = `${SITE_ORIGIN}/`;
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/og-image.jpg`;

export const HOME_META = {
    title: "Free Meme Generator & Meme Maker Online | RexedUp",
    description: "Create memes for free with RexedUp. Choose a meme template or upload your own image, customize text and effects, and download your creation.",
    url: HOME_URL,
    image: DEFAULT_OG_IMAGE,
    imageAlt: "RexedUp free online anime meme generator",
    robots: "index, follow",
};

/* Homepage SEO copy (also used for the static prerender shell). */
export const HOME_SEO = {
    heading: "Free Online Meme Generator",
    intro: "RexedUp is a free, browser-based anime meme generator. Pick a ready-to-use Jujutsu Kaisen, Blue Lock, or reaction template, or upload your own image, then add draggable text, pick from 19 fonts and 15 text effects, and download a PNG or GIF. Everything is edited locally in your browser — no account required.",
    features: [
        { title: "Anime & reaction templates", text: "Start from built-in and community-uploaded meme templates or bring your own image." },
        { title: "Draggable text layers", text: "Add multiple text layers, drag and pinch to position them, and pick from 19 fonts and 15 text effects." },
        { title: "Image adjustments", text: "Tune brightness, contrast, saturation, blur, dim, and vignette without leaving the page." },
        { title: "PNG & GIF downloads", text: "Save a crisp PNG, copy to clipboard, or export a GIF at 320, 480, or 640 px wide." },
        { title: "Private by default", text: "Editing happens in your browser. Your uploads and text are never sent to a server." },
        { title: "Free, no account", text: "Open the editor and make a meme right away. There is no mandatory sign-up." },
    ],
    steps: [
        { title: "Choose a template or image", text: "Pick a meme template from the strip or the full picker, or upload your own picture." },
        { title: "Add and style your text", text: "Type your caption, drag text anywhere on the canvas, and adjust the font, effect, and color." },
        { title: "Save or share", text: "Download a PNG, make a GIF, or copy the finished meme straight to your clipboard." },
    ],
    faq: [
        { q: "Is RexedUp really free?", a: "Yes. The meme generator, all built-in templates, custom uploads, text effects, and PNG and GIF exports are free to use with no mandatory account." },
        { q: "Do my uploaded images get stored online?", a: "No. Custom images and the memes you edit stay in your browser and are rendered locally on a canvas. Nothing you edit is uploaded to RexedUp." },
        { q: "How do I make a meme?", a: "Select a template or upload an image, edit the text layers in the Text and Style tabs, drag the text into place, and choose Save PNG or Make GIF." },
        { q: "Can I add more than one caption?", a: "Yes. Use + Add text to create additional draggable text layers, each with its own font, effect, color, size, and rotation." },
        { q: "What fonts and effects are available?", a: "RexedUp includes 19 fonts — from Anton and Bangers to Impact and Press Start 2P — plus 15 text effects such as Manga, Gradient, Glow, Neon, Glitch, and Sticker." },
        { q: "What can I download?", a: "You can save a PNG, copy the image to your clipboard, or export a GIF at 320, 480, or 640 px wide. PNG and GIF files are generated in your browser." },
    ],
};

export function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export const escapeXml = escapeHtml;

export function slugify(input) {
    const cleaned = String(input ?? "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60)
        .replace(/-$/, "");
    return cleaned || "meme";
}

export function getTemplateSlug(template) {
    return template?.slug || slugify(template?.name);
}

export function templatePath(slug) {
    return `/template/${encodeURIComponent(slug)}`;
}

/** Link from a template preview page into the homepage editor with that template selected. */
export function editorPath(slug) {
    return `/?template=${encodeURIComponent(slug)}`;
}

export function templateUrl(slug) {
    return `${SITE_ORIGIN}${templatePath(slug)}`;
}

export function absoluteImageUrl(src) {
    if (!src) return DEFAULT_OG_IMAGE;
    if (/^https?:\/\//i.test(src)) return src;
    return `${SITE_ORIGIN}/${String(src).replace(/^\/+/, "")}`;
}

export function templateTags(t) {
    return Array.isArray(t?.tags) ? t.tags.map((x) => String(x).toLowerCase().trim()).filter(Boolean) : [];
}

function publicImage(raw) {
    return typeof raw === "string" && /^https:\/\//i.test(raw) ? raw : "";
}

function shortIdSuffix(id) {
    return String(id ?? "").replace(/[^a-zA-Z0-9]/g, "").slice(-6).toLowerCase() || "meme";
}

/** Resolve the same collision-free slug used by the sitemap and template pages. */
export function getDbTemplateSlug(raw, reservedSlugs = new Set()) {
    const base = slugify(raw?.name);
    const suffix = shortIdSuffix(raw?._id || raw?.id);
    let slug = base;
    if (reservedSlugs.has(slug)) slug = `${base}-${suffix}`;
    let n = 2;
    while (reservedSlugs.has(slug)) slug = `${base}-${suffix}-${n++}`;
    return slug;
}

/** Build a safe Instagram or TikTok link from a handle or platform URL. */
export function socialLink(value, platform) {
    const raw = String(value ?? "").trim();
    if (!raw) return "";
    if (/^https:\/\//i.test(raw)) {
        const host = platform === "instagram" ? "^(?:www\\.)?instagram\\.com\\/" : "^(?:www\\.)?tiktok\\.com\\/";
        return new RegExp(host, "i").test(raw.slice(8)) ? raw : "";
    }
    const handle = raw.replace(/^@+/, "");
    if (!/^[A-Za-z0-9._]{1,40}$/.test(handle)) return "";
    return platform === "instagram"
        ? `https://instagram.com/${encodeURIComponent(handle)}`
        : `https://tiktok.com/@${encodeURIComponent(handle)}`;
}

/* Only public fields from GET /memes/templates are kept. */
export function normalizeDbTemplates(payload, reservedSlugs = new Set()) {
    const rawList = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
    const used = new Set(reservedSlugs);
    const templates = [];

    for (const raw of rawList) {
        if (!raw || typeof raw !== "object") continue;
        const name = typeof raw.name === "string" ? raw.name.trim().slice(0, 100) : "";
        const image = publicImage(raw.image);
        if (!name || !image) continue;

        const id = String(raw._id || raw.id || "");
        const slug = getDbTemplateSlug({ ...raw, _id: id }, used);
        used.add(slug);

        const tags = Array.isArray(raw.tags) ? raw.tags.map((x) => String(x).trim().toLowerCase()).filter(Boolean).slice(0, 10) : [];
        const text = typeof raw.text === "string" ? raw.text : "";
        const texts = Array.isArray(raw.texts) && raw.texts.length ? raw.texts : [text];
        const date = raw.updatedAt || raw.createdAt;
        const lastmod = typeof date === "string" && /^\d{4}-\d{2}-\d{2}T/.test(date) ? date.slice(0, 10) : "";

        templates.push({
            id: id || slug,
            dbId: id,
            name,
            slug,
            url: templateUrl(slug),
            path: templatePath(slug),
            image,
            imageAlt: `${name} meme template on RexedUp`,
            seoTitle: `${name} Meme Template | RexedUp`,
            seoDescription: `Customize the ${name} meme template for free on RexedUp. Add your own text, drag it into place, and download a PNG or GIF — no account needed.`,
            seoContent: {
                description: typeof raw.description === "string" && raw.description.trim()
                    ? raw.description.trim().slice(0, 300)
                    : `A community-uploaded meme template titled "${name}"${tags.length ? `, tagged with ${tags.slice(0, 4).join(", ")}` : ""}, ready to edit in your browser.`,
                howTo: "Type in the Text tab, drag the caption wherever you want it, choose a font and effect in the Style tab, then save a PNG or GIF.",
            },
            description: typeof raw.description === "string" ? raw.description.trim().slice(0, 300) : "",
            creatorName: typeof raw.creatorName === "string" && raw.creatorName.trim() ? raw.creatorName.trim().slice(0, 60) : "Anonymous",
            instagram: typeof raw.instagram === "string" ? raw.instagram.trim() : "",
            tiktok: typeof raw.tiktok === "string" ? raw.tiktok.trim() : "",
            tags,
            text,
            texts,
            look: raw.look && typeof raw.look === "object" ? raw.look : {},
            size: Number.isFinite(Number(raw.size)) ? Number(raw.size) : 14,
            textPositions: Array.isArray(raw.textPositions) ? raw.textPositions : [],
            allCaps: Boolean(raw.allCaps),
            shrinkAbove: Boolean(raw.shrinkAbove),
            textAlignment: ["left", "center", "right"].includes(raw.textAlignment) ? raw.textAlignment : "center",
            strokeWidth: Number.isFinite(Number(raw.strokeWidth)) ? Number(raw.strokeWidth) : undefined,
            lastmod,
            isDbTemplate: true,
        });
    }
    return templates;
}

export function getRelatedTemplates(template, builtinTemplates, count = 4) {
    const pool = builtinTemplates.filter((t) => t.slug !== template?.slug);
    const tags = new Set(templateTags(template));
    const index = builtinTemplates.findIndex((t) => t.slug === template?.slug);

    return pool
        .map((t) => ({
            t,
            score: templateTags(t).filter((tag) => tags.has(tag)).length * 10 - Math.abs((index < 0 ? 0 : index) - builtinTemplates.indexOf(t)),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, count)
        .map((x) => x.t);
}

export function getTemplateSeoMeta(template) {
    if (!template) return null;
    const url = template.url || templateUrl(template.slug);
    const image = absoluteImageUrl(template.image);
    const title = template.seoTitle || `${template.name} Meme Template | RexedUp`;
    const description = template.seoDescription || template.seoContent?.description || `Edit the ${template.name} meme template for free on RexedUp.`;
    return {
        title,
        description,
        url,
        image,
        imageAlt: template.imageAlt || `${template.name} meme template`,
        robots: "index, follow",
    };
}

/* ---------- document head management (single canonical, no duplicates) ---------- */

function setMetaByName(name, content) {
    if (typeof document === "undefined" || !content) return;
    const nodes = Array.from(document.head.querySelectorAll(`meta[name="${name}"]`));
    const first = nodes[0] || document.head.appendChild(document.createElement("meta"));
    first.setAttribute("name", name);
    first.setAttribute("content", content);
    nodes.slice(1).forEach((node) => node.remove());
}

function setMetaByProperty(property, content) {
    if (typeof document === "undefined" || !content) return;
    const nodes = Array.from(document.head.querySelectorAll(`meta[property="${property}"]`));
    const first = nodes[0] || document.head.appendChild(document.createElement("meta"));
    first.setAttribute("property", property);
    first.setAttribute("content", content);
    nodes.slice(1).forEach((node) => node.remove());
}

export function setRobotsDirective(content) {
    setMetaByName("robots", content);
}

export function updateDocumentMeta(meta) {
    if (typeof document === "undefined" || !meta) return;
    document.title = meta.title;

    setMetaByName("description", meta.description);
    setMetaByProperty("og:title", meta.title);
    setMetaByProperty("og:description", meta.description);
    setMetaByProperty("og:url", meta.url);
    setMetaByProperty("og:image", meta.image);
    setMetaByProperty("og:image:alt", meta.imageAlt || "");
    setMetaByName("twitter:title", meta.title);
    setMetaByName("twitter:description", meta.description);
    setMetaByName("twitter:image", meta.image);
    setMetaByName("robots", meta.robots || "index, follow");

    const canonicals = Array.from(document.head.querySelectorAll('link[rel="canonical"]'));
    const canonical = canonicals[0] || document.head.appendChild(document.createElement("link"));
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", meta.url);
    canonicals.slice(1).forEach((node) => node.remove());
}

export const NOT_FOUND_META = {
    title: "Template Not Found | RexedUp",
    description: "That meme template could not be found on RexedUp. Browse the free online meme generator and available anime templates instead.",
    url: HOME_URL,
    image: DEFAULT_OG_IMAGE,
    imageAlt: "RexedUp free online anime meme generator",
    robots: "noindex, follow",
};

export const PUBLISH_META = {
    title: "Publish a Meme Template | RexedUp",
    description: "Upload your own meme template to RexedUp, add a name and description, and share it with the community. No account required.",
    url: `${SITE_ORIGIN}/publish`,
    image: DEFAULT_OG_IMAGE,
    imageAlt: "RexedUp free online anime meme generator",
    robots: "noindex, follow",
};

/* ---------- lightweight build-time prerender HTML (noscript fallback only) ----------
   Never render raw text into #root for JS-enabled visitors: before React mounts it would
   paint unstyled text on screen. Keep SEO in <head> + sitemap.xml, and place readable
   fallback markup inside <noscript> for no-JS clients. */

const NOSCRIPT_STYLE = `<style>
.no-js-seo{max-width:960px;margin:0 auto;padding:32px 20px 48px;color:#e8f0fa;font:15px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif}
.no-js-seo h1{font-size:28px;font-weight:700;line-height:1.25;margin:0 0 12px}
.no-js-seo h2{font-size:19px;font-weight:700;line-height:1.3;margin:26px 0 8px}
.no-js-seo p{margin:0 0 12px;color:#b7c4d6}
.no-js-seo ol,.no-js-seo ul{margin:0 0 14px;padding-left:22px}
.no-js-seo li{margin:4px 0}
.no-js-seo a{color:#38d6ff;text-decoration:underline}
.no-js-seo .no-js-btn{display:inline-block;padding:10px 16px;border-radius:12px;background:#38d6ff;color:#031018;font-weight:700;text-decoration:none;margin:6px 0 12px}
.no-js-seo img{display:block;max-width:100%;height:auto;border-radius:12px;margin:14px 0}
.no-js-seo details{margin:0 0 10px;padding:10px 14px;border:1px solid #1b2638;border-radius:10px;background:#0b111b}
.no-js-seo summary{cursor:pointer;font-weight:600}
.no-js-seo details p{margin:8px 0 0}
</style>`;

export function renderHomeSeoHtml(templates) {
    const links = templates
        .map((t) => `<li><a href="${escapeHtml(templatePath(t.slug))}">${escapeHtml(t.name)}</a></li>`)
        .join("");
    const steps = HOME_SEO.steps
        .map((s) => `<li><strong>${escapeHtml(s.title)}</strong> — ${escapeHtml(s.text)}</li>`)
        .join("");
    const faq = HOME_SEO.faq
        .map((item) => `<details><summary>${escapeHtml(item.q)}</summary><p>${escapeHtml(item.a)}</p></details>`)
        .join("");
    return `<noscript>${NOSCRIPT_STYLE}<div class="mms"><main class="no-js-seo">
<h1>${escapeHtml(HOME_SEO.heading)}</h1>
<p>${escapeHtml(HOME_SEO.intro)}</p>
<h2>How to Make a Meme</h2><ol>${steps}</ol>
<h2>Explore Meme Templates</h2><ul>${links}</ul>
<h2>Frequently Asked Questions</h2>${faq}
</main></div></noscript>`;
}

export function renderTemplateSeoHtml(template, related = []) {
    if (!template) return "";
    const relatedLinks = related
        .map((t) => `<li><a href="${escapeHtml(templatePath(t.slug))}">${escapeHtml(t.name)} Meme Template</a></li>`)
        .join("");
    const width = template.imageWidth ? ` width="${Number(template.imageWidth)}"` : "";
    const height = template.imageHeight ? ` height="${Number(template.imageHeight)}"` : "";
    const editHref = escapeHtml(editorPath(template.slug));
    return `<noscript>${NOSCRIPT_STYLE}<div class="mms"><main class="no-js-seo">
<h1>${escapeHtml(template.name)} Meme Template</h1>
<a class="seo-template-preview" href="${editHref}" aria-label="Edit the ${escapeHtml(template.name)} template"><img src="${escapeHtml(template.image)}" alt="${escapeHtml(template.imageAlt || `${template.name} meme template`)}"${width}${height} loading="lazy" /></a>
<p>${escapeHtml(template.seoContent?.description || template.seoDescription || "")}</p>
<h2>How to Use This Template</h2>
<p>${escapeHtml(template.seoContent?.howTo || "Add your own caption in the editor, drag it into place, and download a PNG or GIF.")}</p>
<p><a class="no-js-btn" href="${editHref}">Edit the ${escapeHtml(template.name)} template</a></p>
<h2>Related Meme Templates</h2><ul>${relatedLinks}</ul>
</main></div></noscript>`;
}

export function buildPrerenderDocument(baseHtml, meta, bodyHtml) {
    let html = baseHtml;
    const headTags = [
        `<title>${escapeHtml(meta.title)}</title>`,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`,
        `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
        `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
        `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
        `<meta property="og:url" content="${escapeHtml(meta.url)}" />`,
        `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
        `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt || "")}" />`,
        `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    ].join("\n    ");

    html = html
        .replace(/<title>[\s\S]*?<\/title>/gi, "")
        .replace(/<meta\s+[^>]*name="description"[^>]*\/?>/gi, "")
        .replace(/<link\s+[^>]*rel="canonical"[^>]*\/?>/gi, "")
        .replace(/<meta\s+[^>]*property="og:(?:title|description|url|image|image:alt)"[^>]*\/?>/gi, "")
        .replace(/<meta\s+[^>]*name="twitter:(?:title|description|image)"[^>]*\/?>/gi, "")
        .replace(/(<meta name="viewport"[^>]*\/?>)/i, `$1\n    ${headTags}`)
        .replace(/<div id="root"><\/div>/i, `<div id="root">${bodyHtml}</div>`);
    return html;
}
