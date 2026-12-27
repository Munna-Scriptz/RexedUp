import { useRef } from "react";
import { Ban, Palette } from "lucide-react";
import { FONTS, STYLES, TEXT_SWATCHES } from "../../data/memeTemplates";
import { Slider } from "./EditorPrimitives";

const DEFAULT_STYLE = "plain";
const DEFAULT_FONT = "Inter";

export default function TextAppearanceControls({ layer, hasLayers = true, onSelectFirstText, onChange, onFontChange, idPrefix }) {
    const pickerRef = useRef(null);
    const disabled = !hasLayers;
    const value = (key, fallback) => layer?.[key] ?? fallback;
    const ensureLayer = () => { if (!layer) onSelectFirstText?.(); };
    const update = (key, val) => { ensureLayer(); onChange(key, val); };
    const updateFont = (font) => { ensureLayer(); onFontChange(font); };
    const colorControl = (key, label, fallback) => (
        <div key={key}>
            <div className="field-head">
                <label className="lbl" htmlFor={`${idPrefix}-${key}`}>{label}</label>
            </div>
            <div className="colorbox">
                <input
                    id={`${idPrefix}-${key}`}
                    type="color"
                    value={value(key, fallback)}
                    disabled={disabled}
                    onChange={(event) => update(key, event.target.value)}
                />
                <span>{value(key, fallback)}</span>
            </div>
        </div>
    );

    return (
        <div className="text-appearance-controls">
            <section>
                <div className="field-head"><span className="lbl">Text effects</span></div>
                <div className="meme-style-grid">
                    <button
                        type="button"
                        className="meme-style-choice meme-default-choice"
                        aria-pressed={!!layer && layer.style === DEFAULT_STYLE}
                        disabled={disabled}
                        onClick={() => update("style", DEFAULT_STYLE)}
                    >
                        <Ban size={15} aria-hidden="true" />
                        <small>Default</small>
                    </button>
                    {STYLES.map(([id, label]) => (
                        <button
                            key={id}
                            type="button"
                            className={`meme-style-choice effect-${id}`}
                            aria-pressed={id !== DEFAULT_STYLE && !!layer && layer.style === id}
                            disabled={disabled}
                            onClick={() => update("style", id)}
                        >
                            <span style={{
                                fontFamily: `Poppins`,
                                color: value("color", "#ffffff"),
                                textShadow: id === "glow" || id === "neon"
                                    ? `0 0 9px ${value("glow", "#06b6d4")}`
                                    : id === "classic" || id === "manga" ? "2px 2px 0 #000" : "none",
                            }}>Aa</span>
                            <small>{label}</small>
                        </button>
                    ))}
                </div>
            </section>

            <section>
                <div className="field-head"><span className="lbl">Font</span></div>
                <div className="meme-font-grid">
                    <button
                        type="button"
                        className="meme-default-choice"
                        aria-pressed={!!layer && layer.font === DEFAULT_FONT}
                        disabled={disabled}
                        onClick={() => updateFont(DEFAULT_FONT)}
                    >
                        <Ban size={15} aria-hidden="true" />
                        <small>Default</small>
                    </button>
                    {FONTS.map(([font, weight]) => (
                        <button
                            key={font}
                            type="button"
                            aria-pressed={font !== DEFAULT_FONT && !!layer && layer.font === font}
                            disabled={disabled}
                            onClick={() => updateFont(font)}
                        >
                            <span style={{ fontFamily: `'${font}', Impact, sans-serif`, fontWeight: weight }}>Aa</span>
                            <small>{font}</small>
                        </button>
                    ))}
                </div>
            </section>

            <div className="meme-color-grid">
                {colorControl("glow", "Effect color", "#06b6d4")}
                {colorControl("strokeColor", "Stroke color", "#000000")}
            </div>

            <section>
                <div className="field-head"><span className="lbl">Text colors</span></div>
                <div className="swatches">
                    <button
                        type="button"
                        className="sw !grid !place-items-center !rounded-full !border-2 !border-[var(--line-2)] !bg-[var(--panel-2)] !text-[var(--accent)] transition hover:!border-white"
                        title="Choose custom text color"
                        aria-label="Choose custom text color"
                        disabled={disabled}
                        onClick={() => pickerRef.current?.click()}
                    >
                        <Palette size={14} aria-hidden="true" />
                    </button>
                    <input
                        ref={pickerRef}
                        type="color"
                        aria-label="Custom text color"
                        value={value("color", "#ffffff")}
                        disabled={disabled}
                        onChange={(event) => update("color", event.target.value)}
                        className="sr-only"
                    />
                    {TEXT_SWATCHES.map((color) => (
                        <button
                            key={color}
                            type="button"
                            className="sw aria-pressed:!border-cyan-300 aria-pressed:!ring-1 aria-pressed:!ring-cyan-300"
                            style={{ background: color }}
                            aria-label={`Set text color to ${color}`}
                            aria-pressed={!!layer && layer.color === color}
                            disabled={disabled}
                            onClick={() => update("color", color)}
                        />
                    ))}
                </div>
            </section>

            <Slider
                id={`${idPrefix}-stroke-width-style`}
                label="Stroke width"
                val={value("strokeWidth", 0)}
                unit="%"
                min={0}
                max={20}
                step={0.5}
                disabled={disabled}
                onChange={(next) => update("strokeWidth", next)}
            />
            <Slider
                id={`${idPrefix}-stroke-opacity`}
                label="Stroke opacity"
                val={value("strokeOpacity", 0)}
                unit="%"
                min={0}
                max={100}
                step={1}
                disabled={disabled}
                onChange={(next) => update("strokeOpacity", next)}
            />
            <Slider
                id={`${idPrefix}-glow-strength`}
                label="Glow intensity"
                val={value("strength", 80)}
                unit="%"
                min={0}
                max={100}
                step={1}
                disabled={disabled}
                onChange={(next) => update("strength", next)}
            />
        </div>
    );
}
