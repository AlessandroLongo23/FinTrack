<script lang="ts">
	import { themeStore } from '$lib/stores/theme';
    import LoginModal from '$lib/components/home/LoginModal.svelte';
	import RegisterModal from '$lib/components/home/RegisterModal.svelte';

	let isLoginModalOpen = $state(false);
	let isRegisterModalOpen = $state(false);
	let isInstantTransition = $state(false);

	const openLoginModal = () => {
		isLoginModalOpen = true;
	};

	const closeLoginModal = () => {
		isLoginModalOpen = false;
	};

	const openRegisterModal = () => {
		isRegisterModalOpen = true;
	};

	const closeRegisterModal = () => {
		isRegisterModalOpen = false;
	};

	const switchToRegister = () => {
		isLoginModalOpen = false;
		isRegisterModalOpen = true;
	};

	const switchToLogin = () => {
		isLoginModalOpen = true;
		isRegisterModalOpen = false;
	};

	const closeAllModals = () => {
		isLoginModalOpen = false;
		isRegisterModalOpen = false;
	};
</script>

<section class="w-full py-12 md:py-24 lg:py-32 xl:py-48 dark:bg-zinc-950 light:bg-zinc-100">
	<div class="container mx-auto px-4 md:px-6">
		<div class="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
			<div class="flex flex-col justify-center space-y-12">
				<div class="space-y-4">
					<p class="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
						Track Your Expenses with Fin<span class="text-indigo-500">Track</span>
					</p>
					<p class="max-w-[600px] text-zinc-500 md:text-xl dark:text-zinc-400">
						Take control of your finances with our comprehensive expense tracking platform. Categorize spending, manage shared accounts, track subscriptions, and get insights into your financial habits.
					</p>
				</div>

				<div class="flex flex-col gap-2 min-[400px]:flex-row">
					<button onclick={openRegisterModal} class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 h-10 px-4 py-2">
						Start Tracking
					</button>
					<!-- <button class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input hover:bg-zinc-100 hover:text-zinc-900 h-10 px-4 py-2">
						View Demo
					</button> -->
				</div>
			</div>
			<div class="flex items-center justify-center">
				<img
					alt="FinTrack Expense Tracking Dashboard"
					class="aspect-4/3 overflow-hidden rounded-lg object-cover object-center"
					height="400"
					src="/preview {$themeStore}.png"
					width="600"
				/>
			</div>
		</div>
	</div>

	<LoginModal
		isOpen={isLoginModalOpen} 
		onClose={closeLoginModal}
		onSwitchToRegister={switchToRegister}
		{isInstantTransition}
	/>

    <RegisterModal
        isOpen={isRegisterModalOpen} 
        onClose={closeRegisterModal}
        onSwitchToLogin={switchToLogin}
        {isInstantTransition}
    />
</section>
