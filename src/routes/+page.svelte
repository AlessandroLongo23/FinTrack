<script>
	import Header from '$lib/components/home/Header.svelte';

	import Hero from '$lib/components/home/Hero.svelte';
	import Features from '$lib/components/home/Features.svelte';
	import Budgeting from '$lib/components/home/Budgeting.svelte';
	import Investing from '$lib/components/home/Investing.svelte';
	import Reviews from '$lib/components/home/Reviews.svelte';
	
	import Footer from '$lib/components/home/Footer.svelte';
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