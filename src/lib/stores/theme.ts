import { writable } from 'svelte/store';
import type { ThemeStore } from '$lib/types';

function createThemeStore(): ThemeStore {
    const { subscribe, set } = writable<string>('dark');

    return {
        subscribe,
        setTheme: (theme: string) => {
            document.documentElement.classList.add('disable-transitions');

            document.documentElement.classList.toggle('dark', theme === 'dark');
            localStorage.setItem('theme', theme);
            set(theme);

            setTimeout(() => {
                document.documentElement.classList.remove('disable-transitions');
            }, 100);
        }
    };
}

export const themeStore = createThemeStore();
