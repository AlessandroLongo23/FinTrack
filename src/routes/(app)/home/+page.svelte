<script>
	import { Calendar, Home, Newspaper, PieChart, Settings, Wallet } from 'lucide-svelte'
	
	let currentMonth = $state("October")
	let currentYear = $state("2024")
	
	const accounts = $state([
	  { name: "Danske Bank", balance: "22170.00", currency: "DKK", color: "bg-purple-500" },
	  { name: "Nordea", balance: "4000.00", currency: "DKK", color: "bg-green-500" }
	])
	
	let selectedAccount = $state(accounts[0]);

	const expenses = $state([
	  { category: "Rent", percentage: 45, color: "bg-red-500" },
	  { category: "Grocery", percentage: 25, color: "bg-green-500" },
	  { category: "Transportation", percentage: 20, color: "bg-teal-500" },
	  { category: "Entertainment", percentage: 10, color: "bg-amber-500" }
	])
	
	const transactions = $state([
	  {
		date: "Mon 28th",
		items: [
		  { description: "Paycheck", amount: 8000, type: "credit", color: "bg-purple-500" }
		]
	  },
	  {
		date: "Sat 5th",
		items: [
		  { description: "Cinema", amount: -120, type: "debit", color: "bg-amber-500" }
		]
	  },
	  {
		date: "Thu 3rd",
		items: [
		  { description: "Netto", amount: -500, type: "debit", color: "bg-green-500" },
		  { description: "Uncle Bob", amount: 150, type: "credit", color: "bg-orange-500" }
		]
	  },
	  {
		date: "Wed 2nd",
		items: [
		  { description: "Netto", amount: -500, type: "debit", color: "bg-green-500" },
		  { description: "Bus", amount: -200, type: "debit", color: "bg-teal-500" },
		  { description: "Fotex", amount: -500, type: "debit", color: "bg-green-500" }
		]
	  },
	  {
		date: "Tue 1st",
		items: [
		  { description: "Rent", amount: -4000, type: "debit", color: "bg-red-500" }
		]
	  }
	]);
	
	const monthlyBudgets = $state([
	  { month: "October 2024", start: "Oct 1", end: "Oct 31", spent: 2690, total: 6000 },
	  { month: "September 2024", start: "Sep 1", end: "Sep 30", spent: 7500, total: 7200 },
	  { month: "August 2024", start: "Aug 1", end: "Aug 31", spent: 5000, total: 6400 }
	])

	$effect(() => {
		for (let i = 0; i < monthlyBudgets.length; i++) {
			monthlyBudgets[i].percentage = Math.round((monthlyBudgets[i].spent / monthlyBudgets[i].total) * 100);
		}
	})

	function selectAccount(account) {
		selectedAccount = account;
	}

	let accentColor = $derived(selectedAccount.color.replace('bg-', 'text-'));
</script>

<div class="min-h-screen bg-zinc-950 text-zinc-100">
	<!-- Left Sidebar -->
	<aside class="fixed left-0 top-0 h-full w-64 border-r border-zinc-800 bg-zinc-900 p-4">
	  <h1 class="mb-8 text-2xl font-bold {accentColor}">FinTrack</h1>
	  
	  <nav class="space-y-2">
		<a href="/" class="flex items-center gap-3 rounded-lg bg-zinc-800 px-4 py-2 text-zinc-100">
		  <Home class="h-5 w-5" /> Home
		</a>
		<a href="/accounts" class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
		  <Wallet class="h-5 w-5" /> Accounts
		</a>
		<a href="/taxes" class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
		  <PieChart class="h-5 w-5" /> Taxes
		</a>
		<a href="/invest" class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
		  <Calendar class="h-5 w-5" /> Invest
		</a>
		<a href="/newsfeed" class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
		  <Newspaper class="h-5 w-5" /> News Feed
		</a>
	  </nav>
	  
	  <div class="absolute bottom-4 w-52 space-y-2">
		<a href="/settings" class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
		  <Settings class="h-5 w-5" /> Settings
		</a>
	  </div>
	</aside>

	<!-- Main Content -->
	<main class="ml-64 flex gap-6 p-6">
	  <div class="flex-1 space-y-6">
		<!-- Accounts -->
		<div class="grid gap-4 md:grid-cols-2">
			{#each accounts as account}
				<button
					class="rounded-xl bg-zinc-900 p-6 text-left transition-all duration-200 hover:ring-2 hover:ring-opacity-50 focus:outline-none focus:ring-2 focus:ring-opacity-50 {account === selectedAccount ? `ring-2 ring-opacity-50 ${account.color.replace('bg-', 'ring-')}` : ''}"
					onclick={() => selectAccount(account)}
				>
					<div class="flex items-center gap-3">
						<div class={`h-4 w-4 rounded-full ${account.color}`}></div>
						<h3 class="font-medium">{account.name}</h3>
					</div>
					<p class="mt-2 text-2xl font-bold">{account.balance} {account.currency}</p>
				</button>
			{/each}
		</div>

		<!-- Expense Chart -->
		<div class="rounded-xl bg-zinc-900 p-6">
		  <div class="relative aspect-square w-full max-w-[400px] mx-auto">
			<svg viewBox="0 0 100 100" class="rotate-[-90deg]">
			  {#each expenses as expense, i}
				{@const offset = expenses.slice(0, i).reduce((acc, curr) => acc + curr.percentage, 0)}
				<circle
				  cx="50"
				  cy="50"
				  r="40"
				  fill="none"
				  stroke-width="20"
				  class={expense.color}
				  stroke-dasharray={`${expense.percentage} 100`}
				  stroke-dashoffset={-offset}
				  style="transition: all 0.3s"
				/>
			  {/each}
			</svg>
			<div class="absolute inset-0 flex items-center justify-center">
			  <div class="space-y-2">
				{#each expenses as expense}
				  <div class="flex items-center gap-2">
					<div class={`h-3 w-3 rounded-full ${expense.color}`}></div>
					<span class="text-sm">{expense.category}</span>
				  </div>
				{/each}
			  </div>
			</div>
		  </div>
		</div>

		<!-- Monthly Budgets -->
		{#each monthlyBudgets as budget}
		  <div class="rounded-xl bg-zinc-900 p-6">
			<div class="flex items-center justify-between mb-2">
			  <h3 class="font-medium">{budget.month}</h3>
			  <p class="text-sm">
				<span class:text-green-500={budget.spent <= budget.total} class:text-red-500={budget.spent > budget.total}>
					{Math.abs(budget.total - budget.spent)} {selectedAccount.currency}
				</span> 
				{budget.spent <= budget.total ? 'left of ' + budget.total : 'overspent'}
			  </p>
			</div>
			<div class="flex items-center gap-2">
			  <span class="text-xs text-zinc-400">{budget.start}</span>
			  <div class="relative flex-1 h-2 overflow-hidden rounded-full bg-zinc-800">
				<div class={`absolute inset-0 ${selectedAccount.color}`} style="right: {100 - budget.percentage}%"></div>
			  </div>
			  <span class="text-xs text-zinc-400">{budget.end}</span>
			</div>
		  </div>
		{/each}
	  </div>

	  <!-- Right Panel - Transactions -->
	  <div class="w-96 rounded-xl bg-zinc-900 p-6">
		<div class="flex items-center justify-between">
		  <h2 class="text-xl font-bold {accentColor}">{currentMonth}</h2>
		  <p class="text-zinc-400">{currentYear}</p>
		</div>
		
		<div class="mt-6 space-y-6">
		  {#each transactions as dayGroup}
			<div>
			  <h3 class="mb-2 text-sm font-medium text-zinc-400">{dayGroup.date}</h3>
			  <div class="space-y-3">
				{#each dayGroup.items as transaction}
				  <div class="flex items-center justify-between">
					<div class="flex items-center gap-3">
					  <div class={`h-3 w-3 rounded-full ${transaction.color}`}></div>
					  <p class="font-medium">{transaction.description}</p>
					</div>
					<p class={transaction.type === 'credit' ? 'text-green-500' : 'text-red-500'}>
					  {transaction.type === 'credit' ? '+' : ''}{transaction.amount} {selectedAccount.currency}
					</p>
				  </div>
				{/each}
			  </div>
			</div>
		  {/each}
		</div>
	  </div>
	</main>
</div>