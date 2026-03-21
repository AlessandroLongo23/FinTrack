import { localeStore } from '$lib/stores/locale.svelte';
import type { Locale, TranslationSchema } from './types';
import { en } from './en';
import { it } from './it';
import { es } from './es';
import { fr } from './fr';
import { da } from './da';

export type { Locale, TranslationSchema };
export { LOCALES, languageMetaMap } from './types';

const translations: Record<Locale, TranslationSchema> = { en, it, es, fr, da };

/**
 * Translates a dot-notation key (e.g. 'nav.dashboard') using the current locale.
 * Falls back to English, then to the raw key if not found.
 *
 * Since localeStore.current is Svelte $state, calling t() inside a Svelte
 * template or $derived automatically tracks the locale and re-renders on change.
 */
export function t(key: string): string {
    const parts = key.split('.');

    const lookup = (locale: Locale): string | undefined => {
        let node: unknown = translations[locale];
        for (const part of parts) {
            if (node == null || typeof node !== 'object') return undefined;
            node = (node as Record<string, unknown>)[part];
        }
        return typeof node === 'string' ? node : undefined;
    };

    return lookup(localeStore.current) ?? lookup('en') ?? key;
}
