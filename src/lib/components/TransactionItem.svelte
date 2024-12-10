<script>
	import { categories } from '$lib/stores/categories.svelte.js'
	let props = $props();

	let type = $derived(categories.find(c => c.name == props.transaction.category).type);
	let color = $derived(categories.find(c => c.name == props.transaction.category).color);
</script>

<div class="flex flex-row justify-between gap-2 items-center dark:hover:bg-zinc-900 hover:bg-zinc-200 cursor-pointer px-4 py-2 transition-all duration-100 ease-in-out rounded-lg w-full">
	<div class="flex flex-row gap-4 justify-start items-center">
		<div class="size-3 rounded-full bg-{color}-500"></div>
		<p class="font-medium dark:text-zinc-50 text-zinc-950">{props.transaction.description}</p>
	</div>
	<p class="{ type == 'income' ? 'dark:text-green-400 text-green-600' : 'dark:text-red-400 text-red-600'}">{type == 'income' ? '+' : '-'}{props.transaction.amount} DKK</p>
</div>