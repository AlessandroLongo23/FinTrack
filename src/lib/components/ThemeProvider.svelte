<script lang="ts">
    import { themeStore } from '$lib/stores/theme';
    import { onMount } from 'svelte';
    import type { Snippet } from 'svelte';
    let { children }: { children: Snippet } = $props();

    onMount(() => {
        const storedTheme = localStorage.getItem('theme') || 'dark';
        themeStore.setTheme(storedTheme);

        return themeStore.subscribe(theme => {
            localStorage.setItem('theme', theme);
        });
    });

    $effect(() => {
        if (typeof window === 'undefined')
            return;
    });
</script>

{@render children()}