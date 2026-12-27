
import React from "react";
import { Link } from "react-router";
import {
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    Download,
    Image,
    Layers3,
    Lightbulb,
    Music2,
    Palette,
    PencilLine,
    Search,
    Sparkles,
    WandSparkles,
    Zap,
} from "lucide-react";

import {
    HOME_SEO,
    editorPath,
    socialLink,
    templatePath,
} from "../../lib/seo/seoMeta";
import { FaInstagram } from "react-icons/fa";

const featureIcons = [
    WandSparkles,
    Image,
    Palette,
    Download,
    Zap,
    Layers3,
];

function SectionHeading({ icon: Icon, title, description }) {
    return (
        <div className="mb-5 flex items-start gap-3">
            {Icon && (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-[var(--accent)]">
                    <Icon size={17} strokeWidth={1.8} />
                </div>
            )}
            <div className="min-w-0">
                <h2 className="text-[15px] font-bold tracking-tight text-[var(--fg)]">
                    {title}
                </h2>
                {description && (
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                        {description}
                    </p>
                )}
            </div>
        </div>
    );
}

function SeoCard({ children, className = "" }) {
    return (
        <div
            className={`min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-5 ${className}`}
        >
            {children}
        </div>
    );
}

function TemplateLinkGrid({ templates = [] }) {
    if (!templates.length) return null;

    return (
        <div className="mt-4 flex flex-wrap gap-3">
            {templates.map((t) => (
                <Link
                    key={t.slug}
                    to={templatePath(t.slug)}
                    className="group relative aspect-[16/10] min-w-0 flex-[1_1_calc(50%-6px)] overflow-hidden rounded-xl border border-[var(--line-2)] bg-black transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:flex-[1_1_180px]"
                >
                    <img
                        src={t.image}
                        alt={t.imageAlt || `${t.name} meme template`}
                        width={t.imageWidth || 640}
                        height={t.imageHeight || 360}
                        loading="lazy"
                        className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />

                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-3 pb-3 pt-8">
                        <span className="truncate text-xs font-semibold text-white">
                            {t.name}
                        </span>
                        <ArrowRight
                            size={14}
                            className="shrink-0 text-white opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                        />
                    </div>
                </Link>
            ))}
        </div>
    );
}

function FeatureGrid() {
    return (
        <div className="flex flex-wrap gap-x-5 gap-y-5">
            {HOME_SEO.features.map((feature, index) => {
                const Icon = featureIcons[index % featureIcons.length];

                return (
                    <div
                        key={feature.title}
                        className="flex min-w-0 flex-[1_1_220px] items-start gap-3"
                    >
                        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--bg)] text-[var(--accent)]">
                            <Icon size={16} strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0">
                            <h3 className="text-[13px] font-semibold text-[var(--fg)]">
                                {feature.title}
                            </h3>
                            <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                                {feature.text}
                            </p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function StepsList() {
    return (
        <ol className="flex flex-col gap-4">
            {HOME_SEO.steps.map((step, index) => (
                <li key={step.title} className="flex items-start gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--bg)] text-[11px] font-bold tabular-nums text-[var(--accent)]">
                        {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 pt-0.5">
                        <h3 className="text-[13px] font-semibold text-[var(--fg)]">
                            {step.title}
                        </h3>
                        <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                            {step.text}
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}

function FaqList() {
    return (
        <div className="flex flex-col gap-2">
            {HOME_SEO.faq.map((item) => (
                <details
                    key={item.q}
                    className="group rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-3 transition-colors open:border-[var(--line-2)]"
                >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[12px] font-semibold text-[var(--fg)] [&::-webkit-details-marker]:hidden">
                        <span>{item.q}</span>
                        <ChevronDown
                            size={15}
                            className="shrink-0 text-[var(--muted)] transition-transform duration-200 group-open:rotate-180"
                        />
                    </summary>

                    <p className="mt-2.5 border-t border-[var(--line)] pt-2.5 text-[12px] leading-relaxed text-[var(--muted)]">
                        {item.a}
                    </p>
                </details>
            ))}
        </div>
    );
}

export function HomeSeoContent({ templates = [] }) {
    return (
        <section
            className="mt-7 flex flex-col gap-3.5"
            aria-label="About RexedUp meme generator"
        >
            {/* Introduction */}
            <SeoCard className="relative overflow-hidden">
                <div className="pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-[var(--accent)] opacity-[0.045] blur-3xl" />

                <div className="relative">
                    <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[var(--accent)]">
                        <Sparkles size={14} />
                        <span>Meet RexedUp</span>
                    </div>

                    <h1 className="mb-2 font-[var(--font-display)] text-[clamp(20px,2.5vw,27px)] font-bold leading-tight tracking-[-0.035em] text-[var(--fg)]">
                        {HOME_SEO.heading}
                    </h1>

                    <p className="max-w-3xl text-[13px] leading-[1.7] text-[var(--muted)]">
                        {HOME_SEO.intro}
                    </p>
                </div>
            </SeoCard>

            {/* Features */}
            <SeoCard>
                <SectionHeading
                    icon={Zap}
                    title="Made for fast, free meme creation"
                    description="Everything you need to turn an idea into a shareable meme."
                />
                <FeatureGrid />
            </SeoCard>

            {/* Steps and FAQ */}
            <div className="flex flex-col gap-3.5 lg:flex-row lg:items-start">
                <SeoCard className="flex-1">
                    <SectionHeading
                        icon={Lightbulb}
                        title="How to Make a Meme"
                        description="Create your first meme in just a few simple steps."
                    />
                    <StepsList />
                </SeoCard>

                <SeoCard className="flex-1">
                    <SectionHeading
                        icon={Search}
                        title="Frequently Asked Questions"
                        description="Quick answers about creating and downloading memes."
                    />
                    <FaqList />
                </SeoCard>
            </div>

            {/* Template discovery */}
            {!!templates.length && (
                <SeoCard>
                    <SectionHeading
                        icon={Layers3}
                        title="Explore Meme Templates"
                        description="Find a template, customize it, and start creating."
                    />

                    <TemplateLinkGrid templates={templates} />

                    <div className="mt-4 flex items-center gap-2 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--muted)]">
                        <CheckCircle2 size={14} className="shrink-0 text-[var(--accent)]" />
                        <span>
                            Select any template to preview it and open it directly in the editor.
                        </span>
                    </div>
                </SeoCard>
            )}
        </section>
    );
}

export function TemplateSeoContent({ template, related = [] }) {
    if (!template) return null;

    const editTo = editorPath(template.slug);
    const instagramUrl = socialLink(template.instagram, "instagram");
    const tiktokUrl = socialLink(template.tiktok, "tiktok");

    return (
        <section
            className="mt-7 flex flex-col gap-3.5"
            aria-label={`About the ${template.name} meme template`}
        >
            {/* Template details */}
            <SeoCard>
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 flex-col items-start">
                        <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.13em] text-[var(--accent)]">
                            <Image size={14} />
                            Meme template
                        </div>

                        <h1 className="text-[clamp(21px,2.5vw,28px)] font-bold leading-tight tracking-[-0.035em] text-[var(--fg)]">
                            {template.name} Meme Template
                        </h1>

                        <p className="mt-2 max-w-xl text-[13px] leading-[1.7] text-[var(--muted)]">
                            {template.seoContent?.description || template.seoDescription}
                        </p>

                        {/* Creator information */}
                        {template.isDbTemplate && (
                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--muted)]">
                                <span>
                                    Published by{" "}
                                    <strong className="font-semibold text-[var(--fg)]">
                                        {template.creatorName || "Anonymous"}
                                    </strong>
                                </span>

                                {instagramUrl && (
                                    <a
                                        href={instagramUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
                                    >
                                        <FaInstagram size={14} />
                                        Instagram
                                    </a>
                                )}

                                {tiktokUrl && (
                                    <a
                                        href={tiktokUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
                                    >
                                        <Music2 size={14} />
                                        TikTok
                                    </a>
                                )}
                            </div>
                        )}

                        {/* How to use */}
                        <div className="mt-6">
                            <h2 className="flex items-center gap-2 text-[14px] font-bold text-[var(--fg)]">
                                <PencilLine size={15} className="text-[var(--accent)]" />
                                How to Use This Template
                            </h2>

                            <p className="mt-2 max-w-xl text-[12px] leading-[1.7] text-[var(--muted)]">
                                {template.seoContent?.howTo ||
                                    "Type your caption in the Text tab, drag it into place, and download a PNG or GIF."}
                            </p>
                        </div>

                        {/* Editor CTA */}
                        <Link
                            to={editTo}
                            className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[12px] font-bold text-black transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--panel)]"
                        >
                            <PencilLine size={15} />
                            Edit This Template
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {/* Preview */}
                    <Link
                        to={editTo}
                        aria-label={`Edit the ${template.name} template`}
                        className="group relative block w-full shrink-0 overflow-hidden rounded-xl border border-[var(--line-2)] bg-[var(--bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] lg:w-[46%]"
                    >
                        <img
                            src={template.image}
                            alt={template.imageAlt || `${template.name} meme template preview`}
                            width={template.imageWidth || 640}
                            height={template.imageHeight || 360}
                            loading="lazy"
                            className="max-h-[340px] w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                        />

                        <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-center gap-2 bg-black/65 py-3 text-xs font-semibold text-white opacity-0 backdrop-blur-sm transition-all group-hover:translate-y-0 group-hover:opacity-100">
                            <PencilLine size={14} />
                            Open in Editor
                        </div>
                    </Link>
                </div>
            </SeoCard>

            {/* Related templates */}
            {!!related.length && (
                <SeoCard>
                    <SectionHeading
                        icon={Layers3}
                        title="Related Meme Templates"
                        description="Discover more templates you can customize with RexedUp."
                    />
                    <TemplateLinkGrid templates={related} />
                </SeoCard>
            )}
        </section>
    );
}

export function TemplateNotFound() {
    return (
        <div className="mms">
            <main className="wrap">
                <section className="mt-7">
                    <SeoCard className="relative overflow-hidden">
                        <div className="relative">
                            <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[var(--bg)] text-[var(--accent)]">
                                <Image size={19} />
                            </div>

                            <h1 className="text-2xl font-bold tracking-tight text-[var(--fg)]">
                                Template Not Found
                            </h1>

                            <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-[var(--muted)]">
                                That meme template is not available. Head back to the generator to pick a template or upload your own image.
                            </p>

                            <Link
                                to="/"
                                className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-black transition-opacity hover:opacity-85"
                            >
                                <WandSparkles size={15} />
                                Open Meme Generator
                                <ArrowRight size={14} />
                            </Link>
                        </div>
                    </SeoCard>
                </section>
            </main>
        </div>
    );
}
