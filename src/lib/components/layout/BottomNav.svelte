<script lang="ts">
    import { page } from '$app/stores';
    import { LayoutDashboard, List, ChartPie, PiggyBank, Settings } from 'lucide-svelte';

    const tabs = [
        { text: 'Dashboard',    href: '/private/dashboard',   icon: LayoutDashboard },
        { text: 'Transactions', href: '/private/transactions', icon: List },
        { text: 'Categories',   href: '/private/categories',  icon: ChartPie },
        { text: 'Budgets',      href: '/private/budgets',     icon: PiggyBank },
        { text: 'Settings',     href: '/private/settings',    icon: Settings },
    ];
</script>

<nav
    class="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-card"
    style="z-index: var(--z-dropdown); padding-bottom: env(safe-area-inset-bottom);"
    aria-label="Mobile navigation"
>
    <div class="flex items-stretch h-16">
        {#each tabs as tab}
            {@const isActive = $page.url.pathname.endsWith(tab.href.split('/').pop() ?? '')}
            <a
                href={tab.href}
                class="flex flex-col items-center justify-center flex-1 gap-1 text-[0.65rem] font-medium transition-colors duration-[--duration-fast]"
                style="color: {isActive ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground))'};"
                aria-current={isActive ? 'page' : undefined}
            >
                <div
                    class="flex items-center justify-center rounded-lg w-10 h-6 transition-colors duration-[--duration-fast]"
                    style="background-color: {isActive ? 'oklch(var(--brand) / 0.1)' : 'transparent'};"
                >
                    <svelte:component this={tab.icon} class="size-5 flex-shrink-0" aria-hidden="true" />
                </div>
                <span>{tab.text}</span>
            </a>
        {/each}
    </div>
</nav>
