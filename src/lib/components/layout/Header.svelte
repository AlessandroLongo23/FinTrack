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

<header class="flex flex-row items-center justify-between w-full px-6 py-3 border-b border-border bg-card">
    <!-- Left: page title + account switcher -->
    <div class="flex items-center gap-3">
        <div class="flex flex-col">
            <p class="text-xs" style="color: oklch(var(--muted-foreground));">{currentTime} · {formatDate(now)}</p>
            <h1 class="page-title">{title}</h1>
        </div>
        <div class="h-8 w-px flex-shrink-0" style="background-color: oklch(var(--border));"></div>
        <AccountSwitcher {user} />
    </div>

    <!-- Centre: search bar -->
    <div class="flex-1 max-w-sm mx-6">
        <div class="relative">
            <Search
                class="absolute left-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none"
                style="color: oklch(var(--muted-foreground));"
                aria-hidden="true"
            />
            <input
                type="search"
                placeholder="Search transactions…"
                class="input-base pl-9 w-full"
                aria-label="Search transactions"
            />
        </div>
    </div>

    <!-- Right: actions + user -->
    <div class="flex flex-row items-center gap-3">
        <ThemeToggle />
        <ActivityModal />

        <div
            class="size-9 rounded-full flex items-center justify-center text-sm font-semibold"
            style="background-color: oklch(var(--surface-hover)); color: oklch(var(--foreground));"
            aria-label="User account"
            title={user?.email ?? ''}
        >
            {user?.email?.charAt(0).toUpperCase() ?? '?'}
        </div>
    </div>
</header>
