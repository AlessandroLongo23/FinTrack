<script>
	import { widgetStyle } from '$lib/stores/appearance.svelte.js';
	import { supabase } from '$lib/supabase.js';

	import ProgressBar from '$lib/components/widgets/ProgressBar.svelte';
	import Pie from '$lib/components/widgets/Pie.svelte';

	let { amount, name, start, end} = $props();

	let transactionsInRange = $state([]);

	onMount(async() => {
		const { data: accountsData, error: accountError } = await supabase
            .from('accounts')
            .select('*')
            .eq('user_id', user.id);

        if (accountError) 
            throw accountError;

        let account = accountsData[0];

        const { data: transactionsData, error: transactionError } = await supabase
            .from('transactions')
            .select('*')
            .eq('account_id', account.id);

        if (transactionError) 
            throw transactionError;
        
		transactionsInRange = transactionsData.filter(t => new Date(t.date) >= start && new Date(t.date) <= end);
	});

    let spent = $derived(transactionsInRange.reduce((total, t) => {
		if (!t.income)
			return total + Math.abs(parseFloat(t.amount))

		return total
    }, 0))

	let active = $state(false);

	const toggleBudget = () => {
		active = !active;
	}
</script>

<button onclick={toggleBudget} class="rounded-lg p-6 cursor-pointer animate-appear {widgetStyle}">
	<div class="flex items-center justify-between mb-2">
		<div class="flex items-center gap-2">
			<div class={`h-2 w-2 rounded-full ${spent <= amount ? 'bg-green-500' : 'bg-red-500'}`}></div>
			<h3 class="font-medium text-zinc-900 dark:text-zinc-50">{name}</h3>
		</div>
		<p>
			<span class="text-sm">{Math.abs(amount - spent)} € {spent <= amount ? 'left ' : 'over '}</span>
			<span class="text-sm text-zinc-500">{spent <= amount ? 'of ' : ''} {amount} €</span>
		</p>
	</div>

	<ProgressBar spent={spent} max={amount} start={start} end={end}/>

	{#if active}
		<Pie spent={spent} max={amount} start={start} end={end}/>
	{/if}
</button>