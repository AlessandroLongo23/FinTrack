<script lang="ts">
    import BudgetList from '$lib/components/widgets/BudgetList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';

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

    <div class="flex flex-col w-1/2 h-full">
        <div class="w-full h-1/2 p-4">
            <BudgetList />
        </div>
    </div>
</div>