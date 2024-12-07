<script>
    import LeftBar from '$lib/layout/LeftBar.svelte'

	let { children } = $props();
</script>

<div class="min-h-screen text-zinc-100 flex flex-row dark:bg-zinc-950 dark:text-zinc-100">
    <LeftBar/>
    {@render children()}
</div>