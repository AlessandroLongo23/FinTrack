<script lang="ts">
    import { formatDate, formatTime } from '$lib/utils/date.svelte';
    import { page } from '$app/stores';
    import { onDestroy } from 'svelte';
    import { Search } from 'lucide-svelte';

    import ActivityModal from "$lib/components/ActivityModal.svelte";
    import ThemeToggle from "$lib/components/ThemeToggle.svelte";
    import AccountSwitcher from "$lib/components/layout/AccountSwitcher.svelte";

    import type { User } from '$lib/types';

    let { user }: { user: User | null } = $props();

    let now = $state(new Date());
    let currentTime = $derived(formatTime(now));
    let _pageName = $derived($page.url.pathname.split('/').pop() ?? '');
    let title = $derived(_pageName.charAt(0).toUpperCase() + _pageName.slice(1));

    const interval = setInterval(() => {
        now = new Date();
    }, 1000);

    onDestroy(() => {
        clearInterval(interval);
    });
</script>

<header class="flex flex-row items-center justify-between w-full px-4 md:px-6 py-3 border-b border-border bg-card flex-shrink-0">
    <!-- Left: logo + page title + account switcher -->
    <div class="flex items-center gap-3">
        <a href="/private/dashboard" class="flex items-center gap-2 flex-shrink-0">
            <img
                src="/icon cropped.png"
                alt="FinTrack logo"
                class="h-8 w-8 rounded-lg object-cover"
            />
            <span class="hidden lg:flex text-xl font-bold tracking-tight items-center gap-0">
                <span style="color: oklch(var(--foreground));">Fin</span>
                <span class="text-brand">Track</span>
            </span>
        </a>
        <div class="hidden md:block h-8 w-px flex-shrink-0" style="background-color: oklch(var(--border));"></div>
        <div class="flex flex-col">
            <p class="hidden md:block text-xs" style="color: oklch(var(--muted-foreground));">{currentTime} · {formatDate(now)}</p>
            <h1 class="page-title">{title}</h1>
        </div>
        <div class="hidden md:block h-8 w-px flex-shrink-0" style="background-color: oklch(var(--border));"></div>
        <div class="hidden md:block">
            <AccountSwitcher {user} />
        </div>
    </div>

    <!-- Right: actions + user -->
    <div class="flex flex-row items-center gap-2 md:gap-3">
        <div class="hidden md:flex items-center gap-2">
            <ThemeToggle />
            <ActivityModal />
        </div>

        <div
            class="size-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
            style="background-color: oklch(var(--surface-hover)); color: oklch(var(--foreground));"
            aria-label="User account"
            title={user?.email ?? ''}
        >
            {user?.email?.charAt(0).toUpperCase() ?? '?'}
        </div>
    </div>
</header>
