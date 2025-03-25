<script>
	import '../styles/style.css';
	import '../app.css';

	import ThemeProvider from '$lib/components/ThemeProvider.svelte';
	import { injectAnalytics } from '@vercel/analytics/sveltekit';
	import { dev } from '$app/environment';
	
	let { children } = $props();

	injectAnalytics({ mode: dev ? 'development' : 'production' });
</script>

<ThemeProvider>
	{@render children()}
</ThemeProvider>