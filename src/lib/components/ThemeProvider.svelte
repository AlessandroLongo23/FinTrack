<script>
    import { themeStore } from '$lib/stores/theme.svelte.js';
    import { onMount } from 'svelte';
    let { children } = $props();

    onMount(() => {
        const storedTheme = localStorage.getItem('theme') || 'system';
        themeStore.setTheme(storedTheme);

        return themeStore.subscribe(theme => {
            localStorage.setItem('theme', theme);
        });
    });

    $effect(() => {
        if (typeof window === 'undefined') 
            return;
        
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        return () => {
            mediaQuery.removeEventListener('change', handler);
        };
    });
</script>

{@render children()}