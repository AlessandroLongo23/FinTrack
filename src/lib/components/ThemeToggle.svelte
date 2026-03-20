<script lang="ts">
	import { Sun, Moon } from 'lucide-svelte';
	import { themeStore } from '$lib/stores/theme';

	const toggleTheme = () => {
		const newTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
		themeStore.setTheme(newTheme);
	}
</script>

<button 
	class="p-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-800 relative transition-all duration-100 ease-in-out flex items-center justify-center"
	onclick={toggleTheme}
>
	<div class="relative size-5 flex items-center justify-center">
		<Sun class="absolute theme-toggle-icon size-5 rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0 text-zinc-950 dark:text-zinc-50" />
		<Moon class="absolute theme-toggle-icon size-5 rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100 text-zinc-950 dark:text-zinc-50" />
	</div>
	<span class="sr-only">Toggle theme</span>
</button>