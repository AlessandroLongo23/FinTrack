<script>
	import Feature from '$lib/components/Feature.svelte';
	import { features } from '$lib/stores/features.svelte.js';
</script>

<section id="features" class="w-full py-12 md:py-24 lg:py-32 bg-zinc-100 dark:bg-zinc-900">
	<div class="container mx-auto px-4 md:px-6 text-black dark:text-white">
		<h2 class="text-3xl font-bold tracking-tighter sm:text-5xl text-center mb-12">Investment Features</h2>
		<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
			{#each $features as feature, i}
				<Feature {feature} index={i} />
			{/each}
		</div>
	</div>
</section>