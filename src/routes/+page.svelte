<script>
	import Header from '$lib/homeSections/Header.svelte';

	import Hero from '$lib/homeSections/Hero.svelte';
	import Features from '$lib/homeSections/Features.svelte';
	import Budgeting from '$lib/homeSections/Budgeting.svelte';
	import Investing from '$lib/homeSections/Investing.svelte';
	import Reviews from '$lib/homeSections/Reviews.svelte';
	
	import Footer from '$lib/homeSections/Footer.svelte';
</script>
  
<div class="flex flex-col min-h-screen">
	<Header />
  
	<main class="flex-1">
		<Hero />
		<Features />
		<Budgeting />
		<Investing />
		<Reviews />
	</main>
  
	<Footer />
</div>