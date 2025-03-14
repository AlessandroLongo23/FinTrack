<script>
    import * as ls from 'lucide-svelte';
    import { isHovering, widgetStyle } from '$lib/stores/appearance.js';

    import NavigationButton from '$lib/components/NavigationButton.svelte';

    let tabs = $state([
        { text: 'Dashboard', href: '/private/dashboard', pageicon: ls.LayoutDashboard },
        { text: 'Wallet', href: '/private/wallet', pageicon: ls.Wallet },
        { text: 'Transactions', href: '/private/transactions', pageicon: ls.List },
        { text: 'Subscriptions', href: '/private/subscriptions', pageicon: ls.CalendarSync },
        { text: 'Categories', href: '/private/categories', pageicon: ls.ChartPie },
        { text: 'Budgets', href: '/private/budgets', pageicon: ls.PiggyBank },
    ]);
</script>

<div 
    role='button'
    tabindex='0'
    class="absolute top-0 left-0 h-full {$isHovering ? 'w-52' : 'w-16'} flex flex-col justify-between p-2 border-r transition-all duration-200 ease-out bg-white dark:bg-zinc-925 !rounded-none"
    onmouseenter={() => $isHovering = true}
    onmouseleave={() => $isHovering = false}
>
    <div class="flex flex-col gap-2">
        {#each tabs as tab}
            <NavigationButton href={tab.href} text={tab.text} pageicon={tab.pageicon}/>
        {/each}
    </div>

    <div class="flex flex-col gap-4 w-full">
        <NavigationButton href="/private/settings" text="Settings" pageicon={ls.Settings}/>
    </div>
</div>

<!-- <div class="invisible min-w-16"></div> -->
<div class="invisible {$isHovering ? 'min-w-52' : 'min-w-16'} transition-all duration-200 ease-in-out"></div>