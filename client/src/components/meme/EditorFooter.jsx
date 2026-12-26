import React from "react";
import { FaFacebookF, FaGithub, FaInstagram } from "react-icons/fa";

const SOCIALS = [
    { label: "GitHub", href: "https://github.com/Munna-Scriptz/RexedUp", Icon: FaGithub, size: 15 },
    { label: "Facebook", href: "https://www.facebook.com/rexonfr", Icon: FaFacebookF, size: 14 },
    { label: "Instagram", href: "https://www.instagram.com/rexofr", Icon: FaInstagram, size: 15 },
];

export default function EditorFooter() {
    return (
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
            <span>Rendered locally in your browser.</span>
            <div className="flex items-center gap-3">
                <span>Made by <b className="font-semibold text-slate-100">Munna-Scriptz</b></span>
                <div className="flex items-center gap-2">
                    {SOCIALS.map(({ label, href, Icon, size }) => (
                        <a
                            key={label}
                            href={href}
                            target="_blank"
                            rel="noreferrer noopener"
                            aria-label={label}
                            title={label}
                            className="grid size-8 place-items-center rounded-lg border border-slate-700/80 bg-slate-900/60 text-slate-300 transition hover:border-cyan-400/60 hover:bg-slate-800 hover:text-cyan-200"
                        >
                            <Icon size={size} aria-hidden="true" />
                        </a>
                    ))}
                </div>
            </div>
        </footer>
    );
}
