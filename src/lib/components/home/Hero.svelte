<script>
	import { themeStore } from '$lib/stores/theme.svelte.js';
</script>

<section class="w-full py-12 md:py-24 lg:py-32 xl:py-48 dark:bg-zinc-950 light:bg-zinc-100">
	<div class="container mx-auto px-4 md:px-6">
		<div class="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
			<div class="flex flex-col justify-center space-y-12">
				<div class="space-y-4">
					<h1 class="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
						Learn Investing Risk-Free with Fin<span class="text-indigo-500">Track</span>
					</h1>
					<p class="max-w-[600px] text-zinc-500 md:text-xl dark:text-zinc-400">
						Start your investment journey with $100,000 in virtual money. Practice trading stocks, learn market strategies, and gain confidence before investing real money.
					</p>
				</div>

				<div class="flex flex-col gap-2 min-[400px]:flex-row">
					<button class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 h-10 px-4 py-2">
						Start Trading
					</button>
					<button class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input hover:bg-zinc-100 hover:text-zinc-900 h-10 px-4 py-2">
						View Demo
					</button>
				</div>
			</div>
			<div class="flex items-center justify-center">
				<img
					alt="FinTrack Investment Platform Screenshot"
					class="aspect-4/3 overflow-hidden rounded-lg object-cover object-center"
					height="400"
					src="/preview {$themeStore}.png"
					width="600"
				/>
			</div>
		</div>
	</div>
</section>
