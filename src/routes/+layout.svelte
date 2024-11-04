<script>
	import '../app.css';
	let { children } = $props();
</script>

{@render children()}

<style>
    :global(*) {
		font-family: 'Yrsa', serif;
		font-optical-sizing: auto;
		font-weight: 500;
		font-style: normal;
	}
</style>