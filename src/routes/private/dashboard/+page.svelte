<script>
    import SpendingGraph from '$lib/components/widgets/SpendingGraph.svelte';
    import BalanceGraph from '$lib/components/widgets/BalanceGraph.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';

    let { data } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-4.25rem)] p-2">
    <div class="w-1/4">
        <div class="p-2">
            <TotalWorth />
        </div>

        <div class="p-2">
            <AccountList user={data.user}/>
        </div>
    </div>

    <div class="flex flex-col w-1/2 h-full justify-between">
        <div class="w-full h-full p-2">
            <SpendingGraph user={data.user} />
        </div>
        <div class="w-full h-full p-2">
            <BalanceGraph user={data.user} />
        </div>
    </div>
</div>