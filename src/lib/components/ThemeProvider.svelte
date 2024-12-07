<script>
    import { themeStore } from '$lib/stores/theme.svelte.js';
    import { onMount } from 'svelte';
    let { children } = $props();

    onMount(() => {
        // Check for stored theme preference
        const storedTheme = localStorage.getItem('theme') || 'system';
        themeStore.setTheme(storedTheme);

        // Subscribe to theme changes to persist in localStorage
        return themeStore.subscribe(theme => {
            localStorage.setItem('theme', theme);
        });
    });

    $effect(() => {
        if (typeof window === 'undefined') 
            return;
        
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        const handler = () => {
            const theme = localStorage.getItem('theme');
            if (theme === 'system') {
                themeStore.setTheme('system');
            }
        };

        mediaQuery.addEventListener('change', handler);
        
        return () => {
            mediaQuery.removeEventListener('change', handler);
        };
    });
</script>

{@render children()}