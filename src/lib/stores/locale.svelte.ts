import { browser } from '$app/environment';
import { type Locale, LOCALES } from '$lib/i18n/types';

class LocaleStore {
    current = $state<Locale>('en');

    constructor() {
        if (browser) {
            const saved = localStorage.getItem('locale') as Locale;
            if (saved && LOCALES.includes(saved)) {
                this.current = saved;
            }
        }
    }

    set(locale: Locale) {
        this.current = locale;
        if (browser) {
            localStorage.setItem('locale', locale);
        }
    }
}

export const localeStore = new LocaleStore();
