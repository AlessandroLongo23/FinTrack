<script>
	import ProgressBar from '$lib/components/ProgressBar.svelte'
	import Pie from '$lib/components/Pie.svelte'
	import { categories } from '$lib/data.svelte.js'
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

<button onclick={toggleBudget} class="flex flex-col justify-between gap-4 items-center bg-neutral-900/75 hover:bg-neutral-900 cursor-pointer p-8 rounded-xl w-full transition-all duration-200 ease-in-out">
	<div class="flex flex-row justify-between items-center w-full">
		<p class="text-xl text-white">{props.name}</p>

		<div class="flex flex-row gap-2 items-center">
			{#if spent < props.amount} 
				<p class="text-green-300">{props.amount - spent} DKK left</p>
			{:else}
				<p class="text-red-300">{spent - props.amount} DKK overspent</p>
			{/if}
			<p class="text-white"> of {props.amount} DKK</p>
		</div>
	</div>

	<ProgressBar spent={spent} max={props.amount} start={props.start} end={props.end}/>

	{#if active}
		<Pie spent={spent} max={props.amount} start={props.start} end={props.end}/>
	{/if}
</button>