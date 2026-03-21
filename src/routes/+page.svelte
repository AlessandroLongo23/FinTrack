<script lang="ts">
	import Header from '$lib/components/home/Header.svelte';
	import Hero from '$lib/components/home/Hero.svelte';
	import Marquee from '$lib/components/home/Marquee.svelte';
	import Stats from '$lib/components/home/Stats.svelte';
	import Features from '$lib/components/home/Features.svelte';
	import Budgeting from '$lib/components/home/Budgeting.svelte';
	import Reviews from '$lib/components/home/Reviews.svelte';
	import CTA from '$lib/components/home/CTA.svelte';
	import Footer from '$lib/components/home/Footer.svelte';
</script>

<div class="flex flex-col min-h-screen">
	<Header />

	<main class="flex-1">
		<Hero />
		<Marquee />
		<Stats />
		<Features />
		<Budgeting />
		<Reviews />
		<CTA />
	</main>

	<Footer />
</div>
