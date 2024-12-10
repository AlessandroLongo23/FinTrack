<script>
    import { accountIndex } from '$lib/stores.svelte.js'
    import { categories } from '$lib/stores/categories.svelte.js'
    import { PlusIcon } from 'lucide-svelte'

    let {
        type = '',
        name = '',
        color = 'zinc',
        transactions = [],
        index = 0
    } = $props();

    let balance = transactions.reduce((total, t) => {
        const type = categories.find(c => c.name === t.category).type;
        return total + (type === 'income' ? parseFloat(t.amount) : -parseFloat(t.amount))
    }, 0);

    const switchAccount = () => {
        $accountIndex = index;
    }
</script>

<button onclick={switchAccount} class="
    m-1 rounded-lg p-6 text-left transition-all duration-200 animate-appear shadow-md shadow-zinc-200 dark:shadow-black
    hover:ring-2 hover:ring-opacity-50 focus:outline-hidden focus:ring-2 focus:ring-opacity-50
    bg-zinc-100 border-zinc-200 dark:bg-zinc-925 border dark:border-zinc-900 ring-zinc-300 dark:ring-zinc-700
">
    <div class="flex items-center gap-3">
        <div class="size-4 rounded-full bg-{color}-500"></div>
        <p class="font-medium dark:text-zinc-50 text-zinc-900">{name}</p>
    </div>

    <p class="mt-2 text-2xl font-bold dark:text-zinc-50 text-zinc-900">{balance.toFixed(2)} DKK</p>
</button>

<style>
</style>
