import { writable } from 'svelte/store';

function createThemeStore() {
    const { subscribe, set } = writable('system');

    return {
        subscribe,
        setTheme: (theme) => {
            if (theme === 'system') {
                const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                document.documentElement.classList.toggle('dark', systemTheme === 'dark');
            } else {
                document.documentElement.classList.toggle('dark', theme === 'dark');
            }
            set(theme);
        },
        applyTheme: () => {
            const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
            set(theme);
        }
    };
}

export const themeStore = createThemeStore();