<script>
	import ProgressBar from '$lib/components/ProgressBar.svelte'
	import Pie from '$lib/components/Pie.svelte'
	import { categories } from '$lib/stores/categories.svelte.js'
	import { accounts, accountIndex } from '$lib/stores.svelte.js'

    let props = $props();

	let transactionsInRange = $derived($accounts[$accountIndex].transactions.filter(t => t.date.getTime() >= props.start.getTime() && t.date.getTime() <= props.end.getTime()));
    
    let spent = $derived(transactionsInRange.reduce((total, t) => {
		if (categories.find(c => c.name == t.category).type == 'expense')
			return total + parseFloat(t.amount)

		return total
    }, 0))

	let active = $state(false);

	const toggleBudget = () => {
		active = !active;
	}
</script>

<button onclick={toggleBudget} class="
	rounded-lg p-6 cursor-pointer animate-appear shadow-md
	dark:bg-zinc-925 bg-zinc-100 border dark:border-zinc-900 border-zinc-200 shadow-zinc-200 dark:shadow-black
">
	<div class="flex items-center justify-between mb-2">
		<div class="flex items-center gap-2">
			<div class={`h-2 w-2 rounded-full ${spent <= props.amount ? 'bg-green-500' : 'bg-red-500'}`}></div>
			<h3 class="font-medium text-zinc-900 dark:text-zinc-50">{props.name}</h3>
		</div>
		<p>
			<span class="text-sm">{Math.abs(props.amount - spent)} DKK {spent <= props.amount ? 'left ' : 'over '}</span>
			<span class="text-sm text-zinc-500">{spent <= props.amount ? 'of ' : ''} {props.amount} DKK</span>
		</p>
	</div>

	<ProgressBar spent={spent} max={props.amount} start={props.start} end={props.end}/>

	{#if active}
		<Pie spent={spent} max={props.amount} start={props.start} end={props.end}/>
	{/if}
</button>