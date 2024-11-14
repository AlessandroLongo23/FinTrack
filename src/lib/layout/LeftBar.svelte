<script>
    import { page } from '$app/stores';
    import { editing } from '$lib/stores.svelte.js'
    import NavigationButton from '$lib/components/NavigationButton.svelte'
</script>

<div class="relative flex flex-col left-0 gap-12 px-4 py-12 justify-start items-center w-72 h-screen bg-neutral-900">
    <h1 class='text-4xl font-semibold text-white'>FinTrack</h1>

    <div class="flex flex-col gap-4 justify-start items-start w-full">
        <NavigationButton href='/home' text='Home' icon='fa-solid fa-house' active={$page.url.pathname.endsWith('/home')}/>
        <NavigationButton href='/accounts' text='Accounts' icon='fa-solid fa-wallet' active={$page.url.pathname.endsWith('/accounts')}/>
        <NavigationButton href='/taxes' text='Taxes' icon='fa-solid fa-file-invoice' active={$page.url.pathname.endsWith('/taxes')}/>
        <NavigationButton href='/invest' text='Invest' icon='fa-solid fa-chart-line' active={$page.url.pathname.endsWith('/invest')}/>
        <NavigationButton href='/newsfeed' text='News Feed' icon='fa-solid fa-newspaper' active={$page.url.pathname.endsWith('/newsfeed')}/>
    </div>

    <div class="flex flex-row gap-4 justify-start items-center w-full">
        <button onclick={() => $editing = true} class="bg-neutral-900/75 hover:bg-neutral-900 transition-all duration-200 ease-in-out rounded-xl px-4 py-2 text-white text-lg" aria-label='edit'>
            <i class="fa fa-solid fa-pencil"></i>
        </button>

        <button onclick={() => $editing = false} class="bg-neutral-900/75 hover:bg-neutral-900 transition-all duration-200 ease-in-out rounded-xl px-4 py-2 text-white text-lg" aria-label='done'>
            <i class="fa fa-solid fa-check"></i>
        </button>
    </div>
</div>