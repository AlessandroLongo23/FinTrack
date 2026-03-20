<script lang="ts">
    import BigTransactionList from '$lib/components/widgets/BigTransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';

    import type { User } from '$lib/types';

    interface PageData {
        user: User | null;
    }

    let { data }: { data: PageData } = $props();
</script>

<div class="flex flex-row w-full h-[calc(100vh-5.25rem)] p-4">
    <div class="w-1/4 flex flex-col h-full">
        <div class="p-4 flex-none">
            <TotalWorth />
        </div>

        <div class="p-4 flex-1 min-h-0">
            <AccountList user={data.user}/>
        </div>
    </div>

    <div class="w-3/4 p-4">
        <BigTransactionList />
    </div>
</div>