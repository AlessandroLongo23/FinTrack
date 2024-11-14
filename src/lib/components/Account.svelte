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

<button onclick={switchAccount} class="flex flex-col {$accountIndex == props.index ? 'bg-neutral-900/75 hover:bg-neutral-900' : 'bg-neutral-900/75 hover:bg-neutral-900'}  transition-all duration-200 ease-in-out  justify-between gap-4 items-center p-4 rounded-xl w-full cursor-pointer">
    <div class="flex flex-row gap-4 justify-start items-center w-full">
        <div class="size-4 rounded bg-{props.color}-500"></div>
        <p class="text-xl text-white">{props.name}</p>
    </div>

    <p class="text-lg text-white">{balance.toFixed(2)} DKK</p>
</button>