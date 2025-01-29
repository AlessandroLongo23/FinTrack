<script>
    import { transactions } from '$lib/stores/transactions.svelte.js';
    import { widgetStyle } from '$lib/stores/appearance.svelte.js';
    import { accountIndex } from '$lib/stores/accounts.svelte.js';

    let { account } = $props();

    let balance = $transactions.reduce((total, t) => {
        return total + parseFloat(t.amount);
    }, 0);

    const switchAccount = () => {
        // TODO: switch account
    }
</script>

<button onclick={switchAccount} class="
    flex flex-col items-start gap-2 p-6 m-[0.125rem] rounded-lg transition-all duration-200 animate-appear {widgetStyle}
    ring-2 ring-opacity-0 hover:ring-opacity-50 focus:ring-opacity-100 ring-zinc-500
">
    <div class="flex items-center gap-4">
        <div class="size-3 rounded-full" style="background-color: {account.color}"></div>
        <p class="text-lg font-medium dark:text-zinc-50 text-zinc-900">{account.name}</p>
    </div>
    
    <p class="text-zinc-500 rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs">{account.type}</p>

    <p class="mt-2 text-2xl font-bold dark:text-zinc-50 text-zinc-900">{balance.toFixed(2)} €</p>
</button>