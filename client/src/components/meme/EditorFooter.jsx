import React from "react";
import { FaGithub } from "react-icons/fa";

export default function EditorFooter() {
    return (
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
            <span>Rendered locally in your browser.</span>
            <a
                className="inline-flex items-center gap-1.5 font-medium text-slate-300 transition hover:text-cyan-300"
                href="https://github.com/Munna-Scriptz"
                target="_blank"
                rel="noreferrer noopener"
            >
                <span>Made by</span>
                <span className="font-semibold text-slate-100">Munna-Scriptz</span>
                <FaGithub size={14} aria-hidden="true" />
            </a>
        </footer>
    );
}
