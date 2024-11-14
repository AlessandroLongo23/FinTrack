<script>
    import { page } from '$app/stores';
    import NavigationButton from '$lib/components/NavigationButton.svelte'
</script>

<div class="relative flex flex-col left-0 gap-12 px-4 py-12 justify-start items-center w-72 h-screen bg-neutral-800">
    <h1 class='text-4xl font-semibold text-white'>FinTrack</h1>

    <div class="flex flex-col gap-4 justify-start items-start w-full">
        <NavigationButton href='/home' text='Home' icon='fa-solid fa-house' active={$page.url.pathname.endsWith('/home')}/>
        <NavigationButton href='/accounts' text='Accounts' icon='fa-solid fa-wallet' active={$page.url.pathname.endsWith('/accounts')}/>
        <NavigationButton href='/taxes' text='Taxes' icon='fa-solid fa-file-invoice' active={$page.url.pathname.endsWith('/taxes')}/>
        <NavigationButton href='/invest' text='Invest' icon='fa-solid fa-chart-line' active={$page.url.pathname.endsWith('/invest')}/>
        <NavigationButton href='/newsfeed' text='News Feed' icon='fa-solid fa-newspaper' active={$page.url.pathname.endsWith('/newsfeed')}/>
    </div>
</div>