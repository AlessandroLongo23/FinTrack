<script>
    import { page } from '$app/stores';
    import { editing } from '$lib/stores.svelte.js'
    import NavigationButton from '$lib/components/NavigationButton.svelte'
    import ThemeToggle from '$lib/components/ThemeToggle.svelte'
    import * as ls from 'lucide-svelte'

    // const toggleEditing = () => {
    //     $editing = !$editing;
    // }
</script>

<div class="fixed top-0 left-0 h-screen min-w-60 flex flex-col justify-between p-4 border-r border-zinc-200 bg-zinc-100 dark:border-zinc-900 dark:bg-zinc-925">
    <div>
        <div class="flex flex-row gap-4 justify-between items-center mt-4 mb-8 mx-4">
            <h1 class="text-3xl font-bold flex flex-row gap-0">
                <span class="m-0 text-zinc-900 dark:text-zinc-50 ">Fin</span>
                <span class="m-0 text-indigo-500">T</span>
            </h1>

            <!-- <ThemeToggle /> -->
        </div>
        
        <div class="space-y-2">
            <h2 class="text-zinc-900 dark:text-zinc-50 text-sm font-medium ms-2 pt-4">Finances</h2>
            <NavigationButton href='/dashboard' text='Dashboard' pageicon={ls.LayoutDashboard} active={$page.url.pathname.endsWith('/dashboard')}/>
            <NavigationButton href='/wallet' text='Wallet' pageicon={ls.Wallet} active={$page.url.pathname.endsWith('/wallet')}/>
            <NavigationButton href='/subscriptions' text='Subscriptions' pageicon={ls.CalendarSync} active={$page.url.pathname.endsWith('/subscriptions')}/>
            
            <hr class="border-zinc-400 dark:border-zinc-700 my-2">

            <h2 class="text-zinc-900 dark:text-zinc-50 text-sm font-medium ms-2 pt-4">Trading</h2>
            <NavigationButton href='/invest' text='Invest' pageicon={ls.TrendingUpDown} active={$page.url.pathname.endsWith('/invest')}/>
            <NavigationButton href='/resources' text='Resources' pageicon={ls.Book} active={$page.url.pathname.endsWith('/resources')}/>
            <NavigationButton href='/newsfeed' text='Newsfeed' pageicon={ls.Newspaper} active={$page.url.pathname.endsWith('/newsfeed')}/>
        </div>
    </div>

    <div class="flex flex-col gap-4 w-full">
        <!-- <button onclick={toggleEditing} class="flex flex-row w-full gap-6 items-center rounded-lg px-4 py-2 transition duration-200 hover:bg-zinc-800 {$editing ? 'text-zinc-50 ' : 'text-zinc-50/30' } {$page.url.pathname.endsWith('/accounts') ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
            <i class="fa fa-solid fa-{$editing ? 'check' : 'pencil'}"></i>
            <p class=" text-lg">{$editing ? 'Done' : 'Edit'}</p>
        </button> -->
        
        <NavigationButton href='/settings' text='Settings' pageicon={ls.Settings} active={$page.url.pathname.endsWith('/settings')}/>
    </div>
</div>

<!-- Spacer div to maintain layout -->
<div class="invisible min-w-60"></div>