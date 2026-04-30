import { writable } from 'svelte/store';
import type { ThemeStore } from '$lib/types';

function createThemeStore(): ThemeStore {
    const { subscribe, set } = writable<string>('dark');

    const apply = (theme: string) => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
        set(theme);
    };

    return {
        subscribe,
        setTheme: (theme: string) => {
            const supportsViewTransition =
                typeof document !== 'undefined' &&
                typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function' &&
                document.visibilityState === 'visible';

            if (!supportsViewTransition) {
                document.documentElement.classList.add('disable-transitions');
                apply(theme);
                setTimeout(() => {
                    document.documentElement.classList.remove('disable-transitions');
                }, 100);
                return;
            }

            (document as Document & {
                startViewTransition: (cb: () => void) => void;
            }).startViewTransition(() => apply(theme));
        }
    };
}

export const themeStore = createThemeStore();
