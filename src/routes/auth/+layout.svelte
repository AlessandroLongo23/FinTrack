<script lang="ts">
    import { page } from '$app/stores';
    import type { Snippet } from 'svelte';

    let { children }: { children: Snippet } = $props();
    
    let error = $derived($page.url.searchParams.get('error'));
</script>

{@render children()}