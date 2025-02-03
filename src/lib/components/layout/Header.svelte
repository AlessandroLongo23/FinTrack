<script>
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { page } from '$app/stores';
    import { onDestroy } from 'svelte';
    
    import AddNewTransaction from "$lib/components/AddNewTransaction.svelte";
    import ThemeToggle from "$lib/components/ThemeToggle.svelte";

    let { user } = $props();

    let now = $state(new Date());
    let title = $derived($page.url.pathname.split('/').pop().charAt(0).toUpperCase() + $page.url.pathname.split('/').pop().slice(1));
    
    const interval = setInterval(() => {
        now = new Date();
    }, 1000);

    onDestroy(() => {
        clearInterval(interval);
    });
</script>

<div class="flex flex-row justify-between items-center ps-8 pe-4 py-4 {widgetStyle}">
    <div class="relative flex items-center gap-4">
        <p class="text-2xl font-bold flex flex-row gap-0 transition-all duration-500 delay-100 ease-in-out">
            <span class="m-0 text-zinc-900 dark:text-zinc-50">Fin</span>
            <span class="m-0 text-indigo-500">Track</span>
        </p>

        <p class="text-zinc-500 text-2xl font-bold">/</p>

        <p class="text-zinc-900 dark:text-zinc-100 text-2xl font-bold">{title}</p>
    </div>

    <div class="flex flex-row items-center gap-4">
        <p class="text-zinc-900 dark:text-zinc-100 text-lg font-medium">{now.getHours()}:{now.getMinutes().toString().padStart(2, '0')} {now.getHours() < 12 ? 'AM' : 'PM'} - {now.toLocaleDateString('en-DK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</p>
        <ThemeToggle />
        <AddNewTransaction user={user} />
    </div>
</div>