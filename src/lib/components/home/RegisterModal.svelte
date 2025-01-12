<script>
	import Modal from '../Modal.svelte';

	export let isOpen = false;
	export let onClose = () => {};
	export let onSwitchToLogin = () => {};
	export let isInstantTransition = false;
</script>

<Modal {isOpen} {onClose} {isInstantTransition}>
	<div class="grid gap-6 p-6">
		<div class="flex flex-col space-y-2 text-center">
			<h3 class="text-2xl font-semibold tracking-tight">Create an account</h3>
			<p class="text-sm text-muted-foreground">Enter your details to create your account</p>
		</div>
		
		<form class="space-y-4">
			<div class="space-y-2">
				<label
					for="name"
					class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
				>
					Full Name
				</label>
				<input
					type="text"
					id="name"
					placeholder="John Doe"
					class="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				/>
			</div>

			<div class="space-y-2">
				<label
					for="email"
					class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
				>
					Email
				</label>
				<input
					type="email"
					id="email"
					placeholder="m@example.com"
					class="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				/>
			</div>

			<div class="space-y-2">
				<label
					for="password"
					class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
				>
					Password
				</label>
				<input
					type="password"
					id="password"
					placeholder="••••••••"
					class="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				/>
			</div>

			<div class="space-y-2">
				<label
					for="confirm-password"
					class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
				>
					Confirm Password
				</label>
				<input
					type="password"
					id="confirm-password"
					placeholder="••••••••"
					class="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
				/>
			</div>

			<button
				type="submit"
				class="inline-flex w-full items-center justify-center rounded-lg bg-primary text-primary-foreground h-10 px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:bg-primary/90"
			>
				Create Account
			</button>
		</form>
		
		<div class="relative">
			<div class="absolute inset-0 flex items-center">
				<span class="w-full border-t"></span>
			</div>

			<div class="relative flex justify-center text-xs uppercase">
				<span class="bg-background px-2 text-muted-foreground">Or continue with</span>
			</div>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<button type="button" class="inline-flex items-center justify-center rounded-lg border border-input bg-background h-10 px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
				<i class="fa-brands fa-github mr-2 h-4 w-4"></i>
				Github
			</button>

			<button
				type="button"
				class="inline-flex items-center justify-center rounded-lg border border-input bg-background h-10 px-4 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
			>
				<i class="fa-brands fa-google mr-2 h-4 w-4"></i>
				Google
			</button>
		</div>

		<div class="text-center text-sm text-muted-foreground">
			Already have an account?{" "}
			<button 
				onclick={onSwitchToLogin} 
				class="underline underline-offset-4 hover:text-primary"
			>
				Sign in
			</button>
		</div>
	</div>
</Modal>