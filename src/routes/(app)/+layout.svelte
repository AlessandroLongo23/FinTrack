<script>
    import LeftBar from '$lib/layout/LeftBar.svelte'

	let { children } = $props();
</script>

<div class="flex flex-row">
    <LeftBar/>
    {@render children()}
</div>

<style>
</style>