<script>
    import { page } from '$app/stores';
    import { editing } from '$lib/stores.svelte.js'
    import NavigationButton from '$lib/components/NavigationButton.svelte'
    import { House, Wallet, ChartPie, Calendar, Newspaper, Settings } from 'lucide-svelte'

    // const toggleEditing = () => {
    //     $editing = !$editing;
    // }
</script>

<div class="relative flex flex-col justify-between left-0 h-screen w-72 border-r border-zinc-800 bg-zinc-900 p-4 text-zinc-100">
    <div>
        <h1 class="mb-8 text-2xl font-bold">FinTrack</h1>
        
        <div class="space-y-2">
            <NavigationButton href='/home' text='Home' pageicon={House} active={$page.url.pathname.endsWith('/home')}/>
            <NavigationButton href='/accounts' text='Accounts' pageicon={Wallet} active={$page.url.pathname.endsWith('/accounts')}/>
            <NavigationButton href='/taxes' text='Taxes' pageicon={ChartPie} active={$page.url.pathname.endsWith('/taxes')}/>
            <NavigationButton href='/invest' text='Invest' pageicon={Calendar} active={$page.url.pathname.endsWith('/invest')}/>
            <NavigationButton href='/newsfeed' text='News Feed' pageicon={Newspaper} active={$page.url.pathname.endsWith('/newsfeed')}/>
        </div>
    </div>

    <div class="flex flex-col gap-4 w-full">
        <!-- <button onclick={toggleEditing} class="flex flex-row w-full gap-6 items-center rounded-xl px-4 py-2 transition duration-200 hover:bg-neutral-800 {$editing ? 'text-white ' : 'text-white/30' } {$page.url.pathname.endsWith('/accounts') ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
            <i class="fa fa-solid fa-{$editing ? 'check' : 'pencil'}"></i>
            <p class=" text-lg">{$editing ? 'Done' : 'Edit'}</p>
        </button> -->
        
        <NavigationButton href='/settings' text='Settings' pageicon={Settings} active={$page.url.pathname.endsWith('/settings')}/>
    </div>
</div>