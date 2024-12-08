<script>
    import { page } from '$app/stores';
    import { editing } from '$lib/stores.svelte.js'
    import NavigationButton from '$lib/components/NavigationButton.svelte'
    import ThemeToggle from '$lib/components/ThemeToggle.svelte'
    import { LayoutDashboard, Wallet, Book, TrendingUpDown, Newspaper, Settings } from 'lucide-svelte'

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
            <NavigationButton href='/dashboard' text='Dashboard' pageicon={LayoutDashboard} active={$page.url.pathname.endsWith('/dashboard')}/>
            <NavigationButton href='/wallet' text='Wallet' pageicon={Wallet} active={$page.url.pathname.endsWith('/wallet')}/>
            <NavigationButton href='/invest' text='Invest' pageicon={TrendingUpDown} active={$page.url.pathname.endsWith('/invest')}/>
            <NavigationButton href='/resources' text='Resources' pageicon={Book} active={$page.url.pathname.endsWith('/resources')}/>
            <NavigationButton href='/newsfeed' text='News Feed' pageicon={Newspaper} active={$page.url.pathname.endsWith('/newsfeed')}/>
        </div>
    </div>

    <div class="flex flex-col gap-4 w-full">
        <!-- <button onclick={toggleEditing} class="flex flex-row w-full gap-6 items-center rounded-lg px-4 py-2 transition duration-200 hover:bg-zinc-800 {$editing ? 'text-zinc-50 ' : 'text-zinc-50/30' } {$page.url.pathname.endsWith('/accounts') ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
            <i class="fa fa-solid fa-{$editing ? 'check' : 'pencil'}"></i>
            <p class=" text-lg">{$editing ? 'Done' : 'Edit'}</p>
        </button> -->
        
        <NavigationButton href='/settings' text='Settings' pageicon={Settings} active={$page.url.pathname.endsWith('/settings')}/>
    </div>
</div>

<!-- Spacer div to maintain layout -->
<div class="invisible min-w-60"></div>