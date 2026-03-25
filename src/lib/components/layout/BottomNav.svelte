<script lang="ts">
    import { page } from '$app/stores';
    import { LayoutDashboard, List, ChartPie, PiggyBank, Settings, Plus } from 'lucide-svelte';
    import { activityModal } from '$lib/stores/activityModal.svelte';
    import { t } from '$lib/i18n';

    const tabs = [
        { key: 'nav.dashboard',    href: '/private/dashboard',   icon: LayoutDashboard },
        { key: 'nav.transactions', href: '/private/transactions', icon: List },
        { key: 'nav.categories',   href: '/private/categories',  icon: ChartPie },
        { key: 'nav.budgets',      href: '/private/budgets',     icon: PiggyBank },
        { key: 'nav.settings',     href: '/private/settings',    icon: Settings },
    ];
</script>

<!-- FAB: mobile-only floating action button to add a new transaction -->
<button
    onclick={() => activityModal.open()}
    class="md:hidden fixed right-4 flex items-center justify-center rounded-xl size-14 transition-transform duration-[--duration-fast] active:scale-95 focus-visible:outline-none focus-visible:outline-offset-2"
    style="
        bottom: calc(4rem + 0.75rem + env(safe-area-inset-bottom));
        background-color: oklch(var(--brand));
        color: oklch(var(--brand-foreground));
        box-shadow: 0 4px 16px oklch(var(--brand) / 0.4), 0 1px 4px oklch(0 0 0 / 0.15);
        z-index: calc(var(--z-dropdown) + 1);
        outline-color: oklch(var(--brand) / 0.6);
    "
    aria-label={t('bottomNav.addTransaction')}
    aria-haspopup="dialog"
>
    <Plus class="size-6" aria-hidden="true" />
</button>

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
                <span>{t(tab.key)}</span>
            </a>
        {/each}
    </div>
</nav>
