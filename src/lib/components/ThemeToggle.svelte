<script>
	import { Sun, Moon, Laptop } from 'lucide-svelte';
	import { themeStore } from '$lib/stores/theme.svelte.js';
	let isOpen = false;
</script>

<div class="relative">
	<button 
		class="p-2 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800"
		onclick={() => isOpen = !isOpen}
		aria-haspopup="true"
		aria-expanded={isOpen}
	>
		<Sun class="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0" />
		<Moon class="absolute top-2 h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100" />
		<span class="sr-only">Toggle theme</span>
	</button>

	{#if isOpen}
	<div 
		class="absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white dark:bg-zinc-800 ring-1 ring-black ring-opacity-5"
		role="menu"
	>
		<div class="py-1" role="none">
			<button
				class="flex items-center w-full px-4 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
				onclick={() => {
					themeStore.setTheme('light');
					isOpen = false;
				}}
				role="menuitem"
			>
				<Sun class="mr-2 size-4" />
				<span>Light</span>
			</button>
			<button
				class="flex items-center w-full px-4 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
				onclick={() => {
					themeStore.setTheme('dark');
					isOpen = false;
				}}
				role="menuitem"
			>
				<Moon class="mr-2 size-4" />
				<span>Dark</span>
			</button>
			<button
				class="flex items-center w-full px-4 py-2 text-sm text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700"
				onclick={() => {
					themeStore.setTheme('system');
					isOpen = false;
				}}
				role="menuitem"
			>
				<Laptop class="mr-2 size-4" />
				<span>System</span>
			</button>
		</div>
	</div>
	{/if}
</div>