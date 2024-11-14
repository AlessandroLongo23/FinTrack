<script>
	import { categories } from '$lib/data.svelte.js'
	let props = $props();

	let type = $derived(categories.find(c => c.name == props.transaction.category).type);
	let color = $derived(categories.find(c => c.name == props.transaction.category).color);
</script>

<div class="flex flex-row justify-between gap-2 items-center hover:bg-neutral-800 cursor-pointer px-4 py-2 transition-all duration-100 ease-in-out rounded-xl w-full">
	<div class="flex flex-row gap-4 justify-start items-center">
		<div class="size-4 rounded bg-{color}-500"></div>
		<p class="text-lg text-white">{props.transaction.description}</p>
	</div>
	<p class="text-lg { type == 'income' ? 'text-green-300' : 'text-red-300'}">{type == 'income' ? '+' : '-'}{props.transaction.amount} DKK</p>
</div>