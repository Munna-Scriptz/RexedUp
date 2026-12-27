import React from "react";
import { Link } from "react-router";
import { HOME_SEO, editorPath, socialLink, templatePath } from "../../lib/seo/seoMeta";
import "../../styles/seoContent.css";

function TemplateLinkGrid({ templates }) {
    return (
        <div className="seo-template-grid">
            {templates.map((t) => (
                <Link className="seo-template-link" key={t.slug} to={templatePath(t.slug)}>
                    <img
                        src={t.image}
                        alt={t.imageAlt || `${t.name} meme template`}
                        width={t.imageWidth || 640}
                        height={t.imageHeight || 360}
                        loading="lazy"
                    />
                    <span>{t.name}</span>
                </Link>
            ))}
        </div>
    );
}

export function HomeSeoContent({ templates = [] }) {
    return (
        <section className="seo-content" aria-label="About RexedUp meme generator">
            <div className="seo-card seo-intro">
                <h1>{HOME_SEO.heading}</h1>
                <p>{HOME_SEO.intro}</p>
            </div>

            <div className="seo-card">
                <h2>Made for fast, free meme creation</h2>
                <div className="seo-feature-grid">
                    {HOME_SEO.features.map((feature) => (
                        <div className="seo-feature" key={feature.title}>
                            <h3>{feature.title}</h3>
                            <p>{feature.text}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="seo-split">
                <div className="seo-card">
                    <h2>How to Make a Meme</h2>
                    <ol className="seo-steps">
                        {HOME_SEO.steps.map((step) => (
                            <li key={step.title}>
                                <b>{step.title}</b>
                                <span>{step.text}</span>
                            </li>
                        ))}
                    </ol>
                </div>
                <div className="seo-card">
                    <h2>Frequently Asked Questions</h2>
                    <div className="seo-faq">
                        {HOME_SEO.faq.map((item) => (
                            <details key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </div>

            {!!templates.length && (
                <div className="seo-card">
                    <h2>Explore Meme Templates</h2>
                    <p>Open any template page to preview it and jump straight into the editor with that template selected.</p>
                    <TemplateLinkGrid templates={templates} />
                </div>
            )}
        </section>
    );
}

export function TemplateSeoContent({ template, related = [] }) {
    if (!template) return null;
    const editTo = editorPath(template.slug);
    return (
        <section className="seo-content" aria-label={`About the ${template.name} meme template`}>
            <div className="seo-card seo-template-detail">
                <div className="seo-template-copy">
                    <h1>{template.name} Meme Template</h1>
                    <p>{template.seoContent?.description || template.seoDescription}</p>
                    {template.isDbTemplate && (
                        <div className="seo-template-credit">
                            <span>Published by {template.creatorName || "Anonymous"}</span>
                            {socialLink(template.instagram, "instagram") && (
                                <a href={socialLink(template.instagram, "instagram")} target="_blank" rel="noopener noreferrer">Instagram</a>
                            )}
                            {socialLink(template.tiktok, "tiktok") && (
                                <a href={socialLink(template.tiktok, "tiktok")} target="_blank" rel="noopener noreferrer">TikTok</a>
                            )}
                        </div>
                    )}
                    <h2>How to Use This Template</h2>
                    <p>{template.seoContent?.howTo || "Type your caption in the Text tab, drag it into place, and download a PNG or GIF."}</p>
                    <Link className="btn primary" to={editTo}>
                        Edit the {template.name} template
                    </Link>
                </div>
                <Link className="seo-template-preview" to={editTo} aria-label={`Edit the ${template.name} template`}>
                    <img
                        src={template.image}
                        alt={template.imageAlt || `${template.name} meme template preview`}
                        width={template.imageWidth || 640}
                        height={template.imageHeight || 360}
                        loading="lazy"
                    />
                </Link>
            </div>

            {!!related.length && (
                <div className="seo-card">
                    <h2>Related Meme Templates</h2>
                    <TemplateLinkGrid templates={related} />
                </div>
            )}
        </section>
    );
}

export function TemplateNotFound() {
    return (
        <div className="mms">
            <main className="wrap">
                <section className="seo-content">
                    <div className="seo-card seo-intro">
                        <h1>Template Not Found</h1>
                        <p>That meme template is not available. Head back to the generator to pick a template or upload your own image.</p>
                        <Link className="btn primary" to="/">Open the meme generator</Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
