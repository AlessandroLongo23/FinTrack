<script>
    import { formatDate, formatTime } from '$lib/utils/date.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.js';
    import { widgetStyle } from '$lib/stores/appearance.js';
    import { Clock, Calendar } from 'lucide-svelte';
    import { page } from '$app/stores';
    import { onDestroy } from 'svelte';

    import ActivityModal from "$lib/components/ActivityModal.svelte";
    import ThemeToggle from "$lib/components/ThemeToggle.svelte";

    let { user } = $props();

    let now = $state(new Date());
    let currentTime = $derived(formatTime(now));
    let title = $derived($page.url.pathname.split('/').pop().charAt(0).toUpperCase() + $page.url.pathname.split('/').pop().slice(1));
    
    const interval = setInterval(() => {
        now = new Date();
    }, 1000);

    onDestroy(() => {
        clearInterval(interval);
    });
</script>

<header class="flex flex-row items-center justify-between w-full px-6 py-4 border-b bg-white dark:bg-zinc-925">
    <div class="flex flex-col">
        <p class="text-sm text-zinc-500">{currentTime} · {formatDate(now)}</p>
        <h1 class="text-xl font-semibold">{title}</h1>
    </div>

    <div class="flex flex-row items-center gap-4">
        <ThemeToggle />
        <ActivityModal user={user} />
        
        <div class="size-10 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center">
            <p class="font-medium">{user?.email?.charAt(0).toUpperCase()}</p>
        </div>
    </div>
</header>