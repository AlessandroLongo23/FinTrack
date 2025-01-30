<script>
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

<div class="flex flex-row justify-between items-center ps-8 pe-4 pt-5 pb-3 bg-zinc-100 dark:bg-zinc-950">
    <h2 class="text-zinc-900 dark:text-zinc-50 text-2xl font-bold">{title}</h2>

    <div class="flex flex-row items-center gap-4">
        <h2 class="text-zinc-900 dark:text-zinc-50 text-lg font-medium">{now.getHours()}:{now.getMinutes().toString().padStart(2, '0')} {now.getHours() < 12 ? 'AM' : 'PM'} - {now.toLocaleDateString('en-DK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</h2>
        <ThemeToggle />
        <AddNewTransaction user={user} />
    </div>
</div>