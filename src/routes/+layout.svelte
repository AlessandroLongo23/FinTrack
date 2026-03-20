<script lang="ts">
	import '../styles/style.css';
	import '../app.css';

	import ThemeProvider from '$lib/components/ThemeProvider.svelte';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<ThemeProvider>
	{@render children()}
</ThemeProvider>