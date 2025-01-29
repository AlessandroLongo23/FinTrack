<script>
    import LeftBar from '$lib/layout/LeftBar.svelte';
    import Header from '$lib/layout/Header.svelte';

	let { children, data } = $props();
</script>

<div class="min-h-screen text-zinc-100 flex flex-row dark:bg-zinc-950 dark:text-zinc-100">
    <LeftBar/>

    <div class="flex flex-col w-full h-full">
        <Header user={data.user}/>
        {@render children()}
    </div>
</div>