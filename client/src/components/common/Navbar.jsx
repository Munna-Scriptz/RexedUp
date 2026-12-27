import { Upload } from "lucide-react";
import logo from "/rexedupInfo.png"
import { Link, useLocation } from "react-router";

const Navbar = () => {
    const { pathname } = useLocation();

    return (
        <header className="sticky top-0 z-30 -mx-4 border-b border-white/10 bg-[#05080e]/85 px-4 py-3 backdrop-blur-xl">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">

                <Link to={"/"}>
                    <img src={logo} className="md:w-44 w-30" alt="Logo" />
                </Link>

                {pathname !== "/publish" && (
                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        <Link
                            to="/publish"
                            aria-label="Publish meme"
                            className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-400 px-3 text-xs font-bold text-slate-950 shadow-lg shadow-blue-500/15 transition hover:brightness-110 active:scale-[.98] sm:h-10 sm:px-4 sm:text-sm"
                        >
                            <Upload size={16} aria-hidden="true" />
                            <span className="hidden sm:inline">Publish meme</span>
                        </Link>
                    </div>
                )}
            </div>
        </header>
    )
}

export default Navbar
