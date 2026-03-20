<script lang="ts">
    import * as ls from 'lucide-svelte';
    import { isHovering, widgetStyle } from '$lib/stores/appearance';

    import NavigationButton from '$lib/components/layout/NavigationButton.svelte';

    let tabs = $state([
        { text: 'Dashboard', href: '/private/dashboard', icon: ls.LayoutDashboard },
        { text: 'Transactions', href: '/private/transactions', icon: ls.List },
        { text: 'Categories', href: '/private/categories', icon: ls.ChartPie },
        { text: 'Subscriptions', href: '/private/subscriptions', icon: ls.CalendarSync },
        { text: 'Budgets', href: '/private/budgets', icon: ls.PiggyBank },
        { text: 'Shared', href: '/private/shared', icon: ls.Users },
    ]);
</script>

<div 
    role='button'
    tabindex='0'
    class="absolute top-0 left-0 h-full {$isHovering ? 'w-52' : 'w-16'} flex flex-col justify-between p-2 border-r transition-all duration-200 ease-out bg-white dark:bg-zinc-925 !rounded-none"
    onmouseenter={() => $isHovering = true}
    onmouseleave={() => $isHovering = false}
>
    <div class="flex flex-col gap-2 ps-1">
        {#each tabs as tab}
            <NavigationButton href={tab.href} text={tab.text} icon={tab.icon}/>
        {/each}
    </div>

    <div class="flex flex-col gap-4 w-full">
        <NavigationButton href="/private/settings" text="Settings" icon={ls.Settings}/>
    </div>
</div>

<!-- <div class="invisible min-w-16"></div> -->
<div class="invisible {$isHovering ? 'min-w-52' : 'min-w-16'} transition-all duration-200 ease-in-out"></div>