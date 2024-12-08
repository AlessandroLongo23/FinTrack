<script>
	import { fade } from 'svelte/transition';
	
	export let isOpen = false;
	export let onClose = () => {};
	export let isInstantTransition = false;

	function handleBackdropClick(e) {
		if (e.target === e.currentTarget)
			onClose();
	}
</script>

{#if isOpen}
	<div
		class="fixed inset-0 bg-background/80 backdrop-blur-sm z-50"
		onclick={handleBackdropClick}
		role="presentation"
		transition:fade|local={{ duration: isInstantTransition ? 0 : 100 }}
	>
		<div class="fixed left-[50%] top-[50%] translate-x-[-50%] translate-y-[-50%] w-full max-w-lg">
			<div class="bg-background border shadow-lg rounded-lg duration-200">
				<slot />
			</div>
		</div>
	</div>
{/if} 