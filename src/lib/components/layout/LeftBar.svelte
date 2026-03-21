<script lang="ts">
    import * as ls from 'lucide-svelte';
    import { isHovering } from '$lib/stores/appearance';
    import NavigationButton from '$lib/components/layout/NavigationButton.svelte';
    import { t } from '$lib/i18n';

    const tabs = [
        { key: 'nav.dashboard',     href: '/private/dashboard',     icon: ls.LayoutDashboard },
        { key: 'nav.transactions',  href: '/private/transactions',   icon: ls.List },
        { key: 'nav.categories',    href: '/private/categories',     icon: ls.ChartPie },
        { key: 'nav.subscriptions', href: '/private/subscriptions',  icon: ls.CalendarSync },
        { key: 'nav.budgets',       href: '/private/budgets',        icon: ls.PiggyBank },
        { key: 'nav.shared',        href: '/private/shared',         icon: ls.Users },
    ];
</script>

<nav
    aria-label="Main navigation"
    class="hidden md:flex absolute top-0 left-0 h-full {$isHovering ? 'w-52' : 'w-16'} flex-col justify-between p-2 border-r border-border transition-all duration-200 ease-out bg-background !rounded-none"
    onmouseenter={() => $isHovering = true}
    onmouseleave={() => $isHovering = false}
    onfocusin={() => $isHovering = true}
    onfocusout={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) $isHovering = false; }}
>
    <div class="flex flex-col gap-1">
        {#each tabs as tab}
            <NavigationButton href={tab.href} text={t(tab.key)} icon={tab.icon} />
        {/each}
    </div>

    <div class="flex flex-col gap-1 w-full">
        <NavigationButton href="/private/settings" text={t('nav.settings')} icon={ls.Settings} />
    </div>
</nav>

<div class="hidden md:block invisible {$isHovering ? 'min-w-52' : 'min-w-16'} transition-all duration-200 ease-in-out"></div>
