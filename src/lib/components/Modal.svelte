<script>
	import { fade } from 'svelte/transition';
	
	let { 
		isOpen = false, 
		onClose = () => {}, 
		isInstantTransition = false, 
		children 
	} = $props();

	const handleBackdropClick = (e) => {
		if (e.target === e.currentTarget)
			onClose();
	}
</script>

{#if isOpen}
	<div
		class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center text-zinc-900 dark:text-zinc-100"
		onclick={handleBackdropClick}
		role="presentation"
		transition:fade|local={{ duration: isInstantTransition ? 0 : 100 }}
	>
		<div class="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] w-full max-w-lg">
			{@render children()}
		</div>
	</div>
{/if} 