/** OKLCH color utilities for FinTrack category colors.
 *
 *  All category colors are stored as oklch() strings going forward.
 *  Legacy values (hex "#rrggbb" or "0xffRRGGBB") are normalised at runtime
 *  via normalizeColor() — no data migration required.
 */

// ─── OKLCH builders ──────────────────────────────────────────────────

export function makeOklchColor(hue: number, lightness = 0.65, chroma = 0.15): string {
    return `oklch(${lightness} ${chroma} ${hue})`;
}

export function extractHueFromOklch(oklchStr: string): number {
    // Matches "oklch(L C H)" or "oklch(L C H / alpha)"
    const match = oklchStr.match(/oklch\(\s*[\d.]+\s+[\d.]+\s+([\d.]+)/);
    return match ? parseFloat(match[1]) : 0;
}

// ─── Legacy hex → OKLCH hue lookup ───────────────────────────────────
// Maps the 16 predefined hex colors from appearance.ts to their approximate hue.

const HEX_TO_HUE: Record<string, number> = {
    '#ef4444': 4,    // Red
    '#f97316': 26,   // Orange
    '#f59e0b': 43,   // Amber
    '#eab308': 55,   // Yellow
    '#84cc16': 90,   // Lime
    '#22c55e': 142,  // Green
    '#10b981': 162,  // Emerald
    '#14b8a6': 175,  // Teal
    '#06b6d4': 196,  // Cyan
    '#0ea5e9': 206,  // Sky
    '#3b82f6': 222,  // Blue
    '#6366f1': 239,  // Indigo
    '#8b5cf6': 258,  // Violet
    '#a855f7': 270,  // Purple
    '#d946ef': 300,  // Fuchsia
    '#ec4899': 330,  // Pink
};

export function legacyHexToOklch(raw: string): string {
    // Normalise "0xffRRGGBB" → "#rrggbb"
    let hex = raw;
    if (raw.startsWith('0xff') || raw.startsWith('0xFF')) {
        hex = '#' + raw.slice(4).toLowerCase();
    }
    hex = hex.toLowerCase();
    const hue = HEX_TO_HUE[hex] ?? 0;
    return makeOklchColor(hue);
}

// ─── Universal normaliser ─────────────────────────────────────────────

/** Convert any stored color value to a CSS-ready string.
 *  - oklch() strings pass through unchanged.
 *  - Legacy hex and 0xff-prefixed values are converted to oklch.
 *  - Empty / unknown values fall back to a neutral grey oklch.
 */
export function normalizeColor(raw: string | undefined | null): string {
    if (!raw) return makeOklchColor(0, 0.55, 0);
    if (raw.startsWith('oklch')) return raw;
    return legacyHexToOklch(raw);
}

/** Apply alpha to any CSS color string.
 *  - oklch(L C H) → oklch(L C H / alpha)
 *  - #rrggbb       → rgba(r, g, b, alpha)
 */
export function withAlpha(color: string, alpha: number): string {
    if (color.startsWith('oklch(')) {
        return color.replace(/\)$/, ` / ${alpha})`);
    }
    const hex = color.replace('#', '');
    if (hex.length === 6) {
        const r = parseInt(hex.substring(0, 2), 16);
        const g = parseInt(hex.substring(2, 4), 16);
        const b = parseInt(hex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
    return color;
}
