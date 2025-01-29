<script>
	import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';
	
	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToRegister, isInstantTransition } = $props();

	let email = $state('');
	let password = $state('');
	let loading = $state(false);
	let error = $state(null);
	let isNavigating = $state(false);

	$effect(() => {
		if (!isOpen) {
			email = '';
			password = '';
			error = null;
			loading = false;
		}
	});

	const handleLogin = async (event) => {
		if (isNavigating) return;
		
		event.preventDefault();
		loading = true;
		error = null;

		try {
			const { data, error: signInError } = await supabase.auth.signInWithPassword({ 
				email, 
				password 
			});

			if (signInError) {
				error = signInError.message;
				if (error.includes('Invalid login')) {
					error = 'Invalid email or password';
				}
			} else {
				isNavigating = true;
				await new Promise(resolve => setTimeout(resolve, 500));
				await goto('/private/schedule');
			}
		} catch (err) {
			error = err.message;
            console.error(err);
		} finally {
			loading = false;
			isNavigating = false;
		}
	}
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={false}>
	<div class="grid gap-6 p-6 bg-zinc-50 rounded">
		<div class="flex flex-col space-y-2 text-center">
			<h3 class="text-2xl font-semibold tracking-tight">Welcome back</h3>
			<p class="text-sm text-muted-foreground">Enter your credentials to sign in to your account</p>
		</div>
		
		<form class="space-y-4" onsubmit={handleLogin}>
			{#if error}
				<div class="p-3 text-sm text-red-500 bg-red-100 rounded" role="alert">
					{error}
				</div>
			{/if}
			
			<div class="space-y-2">
				<label for="email" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
				<input
					type="email"
					id="email"
					bind:value={email}
					placeholder="m@example.com"
					class="flex rounded h-10 w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
					disabled={loading}
					required
					autocomplete="email"
				/>
			</div>
			<div class="space-y-2">
				<label for="password" class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
				<input
					type="password"
					id="password"
					bind:value={password}
					placeholder="••••••••"
					class="flex rounded h-10 w-full border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
					disabled={loading}
					required
					autocomplete="current-password"
				/>
			</div>
			<button 
				type="submit" 
				class="w-full flex flex-row justify-center items-center bg-blue-300 hover:bg-blue-400 text-zinc-950 dark:text-zinc-50 h-10 px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 rounded"
				disabled={loading}
			>
				{#if loading}
					<span class="inline-block animate-spin mr-2">↻</span> Signing in...
				{:else}
					Sign in
				{/if}
			</button>

			<div class="text-center text-sm">
				<button 
					type="button" 
					class="text-blue-500 hover:underline" 
					onclick={onSwitchToRegister}
					disabled={loading}
				>
					Don't have an account? Sign up
				</button>
			</div>
		</form>
	</div>
</Modal> 