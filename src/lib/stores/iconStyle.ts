import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export type IconStyle = 'outline' | 'bold' | 'bold-duotone' | 'broken' | 'line-duotone';

export interface IconStyleOption {
    value: IconStyle;
    label: string;
}

export const ICON_STYLES: IconStyleOption[] = [
    { value: 'outline',      label: 'Outline' },
    { value: 'bold',         label: 'Bold' },
    { value: 'bold-duotone', label: 'Duotone' },
    { value: 'broken',       label: 'Broken' },
    { value: 'line-duotone', label: 'Line' },
];

const KEY = 'iconStyle';
const DEFAULT: IconStyle = 'outline';

function getInitial(): IconStyle {
    if (!browser) return DEFAULT;
    const stored = localStorage.getItem(KEY) as IconStyle | null;
    return ICON_STYLES.some(s => s.value === stored) ? stored! : DEFAULT;
}

export const iconStyle = writable<IconStyle>(getInitial());

if (browser) {
    iconStyle.subscribe(v => localStorage.setItem(KEY, v));
}

/**
 * Strip the style suffix from a full Solar icon id.
 * e.g. 'solar:wallet-bold-duotone' → 'solar:wallet'
 * Order matters: check multi-word suffixes before single-word ones.
 */
export function stripIconStyle(full: string): string {
    // longest first so 'bold-duotone' is matched before 'bold'
    const suffixes: IconStyle[] = ['bold-duotone', 'line-duotone', 'bold', 'broken', 'outline'];
    for (const s of suffixes) {
        if (full.endsWith(`-${s}`)) return full.slice(0, -(s.length + 1));
    }
    return full;
}

/** Combine a base name with a style: 'solar:wallet' + 'bold' → 'solar:wallet-bold' */
export function applyIconStyle(base: string, style: IconStyle): string {
    return `${base}-${style}`;
}
