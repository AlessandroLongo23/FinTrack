<script>
    import { accountIndex } from '$lib/stores.svelte.js'

    let props = $props();

    let balance = props.transactions.reduce((total, t) => {
        return total + parseFloat(t.amount)
    }, 0);

    const switchAccount = () => {
        $accountIndex = props.index;
    }
</script>

<button onclick={switchAccount} class="rounded-xl bg-zinc-900 p-6 text-left transition-all duration-200 hover:ring-2 hover:ring-opacity-50 focus:outline-none focus:ring-2 focus:ring-opacity-50 {$accountIndex == props.index ? `ring-2 ring-opacity-50 ${props.color.replace('bg-', 'ring-')}` : ''}">
    <div class="flex items-center gap-3">
        <div class="size-4 rounded-full bg-{props.color}-500"></div>
        <p class="font-medium">{props.name}</p>
    </div>

    <p class="mt-2 text-2xl font-bold">{balance.toFixed(2)} DKK</p>
</button>