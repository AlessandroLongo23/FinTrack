<script>
    import { LayoutDashboard, Wallet, CalendarSync, TrendingUpDown, Book, Newspaper, Settings, PiggyBank, ChartPie } from 'lucide-svelte';
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    // import { editing } from '$lib/stores.svelte.js';
    import { page } from '$app/stores';

    import NavigationButton from '$lib/components/NavigationButton.svelte';

    // const toggleEditing = () => {
    //     $editing = !$editing;
    // }
</script>

<div class="fixed top-0 left-0 h-screen w-52 flex flex-col justify-between p-4 {widgetStyle}">
    <div>
        <div class="flex flex-row gap-4 justify-center items-center mt-4 mb-8 mx-4">
            <h1 class="text-3xl font-bold flex flex-row gap-0">
                <span class="m-0 text-zinc-900 dark:text-zinc-50 ">Fin</span>
                <span class="m-0 text-indigo-500">Track</span>
            </h1>
        </div>
        
        <div class="space-y-2">
            <!-- <h2 class="text-zinc-500 text-xs font-medium ms-2 pt-4">Finances</h2> -->
            <NavigationButton href='/private/dashboard' text='Dashboard' pageicon={LayoutDashboard} active={$page.url.pathname.endsWith('/dashboard')}/>
            <NavigationButton href='/private/wallet' text='Wallet' pageicon={Wallet} active={$page.url.pathname.endsWith('/wallet')}/>
            <NavigationButton href='/private/subscriptions' text='Subscriptions' pageicon={CalendarSync} active={$page.url.pathname.endsWith('/subscriptions')}/>
            <NavigationButton href='/private/categories' text='Categories' pageicon={ChartPie} active={$page.url.pathname.endsWith('/categories')}/>
            <NavigationButton href='/private/budgets' text='Budgets' pageicon={PiggyBank} active={$page.url.pathname.endsWith('/budgets')}/>
            
            <!-- <hr class="border-zinc-500/25 my-2">

            <h2 class="text-zinc-500 text-xs font-medium ms-2 pt-4">Trading</h2> -->
            <!-- <NavigationButton href='/private/invest' text='Invest' pageicon={TrendingUpDown} active={$page.url.pathname.endsWith('/invest')}/>
            <NavigationButton href='/private/resources' text='Resources' pageicon={Book} active={$page.url.pathname.endsWith('/resources')}/>
            <NavigationButton href='/private/newsfeed' text='Newsfeed' pageicon={Newspaper} active={$page.url.pathname.endsWith('/newsfeed')}/> -->
        </div>
    </div>

    <div class="flex flex-col gap-4 w-full">
        <!-- <button onclick={toggleEditing} class="flex flex-row w-full gap-6 items-center rounded-lg px-4 py-2 transition duration-200 hover:bg-zinc-800 {$editing ? 'text-zinc-50 ' : 'text-zinc-50/30' } {$page.url.pathname.endsWith('/accounts') ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
            <i class="fa fa-solid fa-{$editing ? 'check' : 'pencil'}"></i>
            <p class=" text-lg">{$editing ? 'Done' : 'Edit'}</p>
        </button> -->
        
        <NavigationButton href='/private/settings' text='Settings' pageicon={Settings} active={$page.url.pathname.endsWith('/settings')}/>
    </div>
</div>

<div class="invisible min-w-52"></div>