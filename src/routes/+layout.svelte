<script>
	import '../app.css';
	import '../styles/style.css';
	import ThemeProvider from '$lib/components/ThemeProvider.svelte';
	let { children } = $props();
</script>

<ThemeProvider>
	{@render children()}
</ThemeProvider>