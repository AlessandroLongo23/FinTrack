<script>
    import { LayoutDashboard, Wallet, CalendarSync, TrendingUpDown, Book, Newspaper, Settings, PiggyBank, ChartPie } from 'lucide-svelte';
    import { isHovering, widgetStyle } from '$lib/stores/appearance.svelte.js';

    import NavigationButton from '$lib/components/NavigationButton.svelte';

    let tabs = $state([
        { text: 'Dashboard', href: '/private/dashboard', pageicon: LayoutDashboard },
        { text: 'Wallet', href: '/private/wallet', pageicon: Wallet },
        { text: 'Subscriptions', href: '/private/subscriptions', pageicon: CalendarSync },
        { text: 'Categories', href: '/private/categories', pageicon: ChartPie },
        { text: 'Budgets', href: '/private/budgets', pageicon: PiggyBank },
    ]);
</script>

<div 
    role='button'
    tabindex='0'
    class="absolute top-0 left-0 h-full {$isHovering ? 'w-52' : 'w-16'} flex flex-col justify-between p-2 transition-all duration-200 ease-out {widgetStyle}"
    onmouseenter={() => $isHovering = true}
    onmouseleave={() => $isHovering = false}
>
    <div class="flex flex-col gap-2">
        {#each tabs as tab}
            <NavigationButton href={tab.href} text={tab.text} pageicon={tab.pageicon}/>
        {/each}
    </div>

    <div class="flex flex-col gap-4 w-full">
        <NavigationButton href="/private/settings" text="Settings" pageicon={Settings}/>
    </div>
</div>

<!-- <div class="invisible min-w-16"></div> -->
<div class="invisible {$isHovering ? 'min-w-52' : 'min-w-16'} transition-all duration-200 ease-in-out"></div>