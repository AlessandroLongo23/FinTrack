<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';

	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToRegister, isInstantTransition }: { isOpen: boolean; onClose: () => void; onSwitchToRegister: () => void; isInstantTransition: boolean } = $props();

	let email: string = $state('');
	let password: string = $state('');
	let loading: boolean = $state(false);
	let error: string | null = $state(null);
	let isNavigating: boolean = $state(false);

	$effect(() => {
		if (!isOpen) {
			email = '';
			password = '';
			error = null;
			loading = false;
		}
	});

	const handleLogin = async (event: Event) => {
		if (isNavigating) return;

		event.preventDefault();
		loading = true;
		error = null;

		if (!supabase) return;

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
				await goto('/private/dashboard');
			}
		} catch (err: unknown) {
			error = (err as Error).message;
            console.error(err);
		} finally {
			loading = false;
			isNavigating = false;
		}
	}
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={true} title="Sign in to FinTrack">
	<div class="card overflow-hidden">
		<div class="flex flex-col space-y-2 text-center px-6 py-5 card-header">
			<p class="section-title text-lg">Welcome back</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">Enter your credentials to sign in to your account</p>
		</div>

		<form class="flex flex-col gap-4 p-6" onsubmit={handleLogin}>
			{#if error}
				<div id="login-error" class="warning-box" style="background-color: oklch(var(--danger-bg)); border-color: oklch(var(--danger) / 0.3); color: oklch(var(--danger-foreground));" role="alert">
					{error}
				</div>
			{/if}

			<div class="form-group">
				<label for="email" class="label-base">Email</label>
				<input
					type="email"
					id="email"
					bind:value={email}
					placeholder="m@example.com"
					class="input-base"
					disabled={loading}
					required
					autocomplete="email"
					aria-describedby={error ? 'login-error' : undefined}
				/>
			</div>
			<div class="form-group">
				<label for="password" class="label-base">Password</label>
				<input
					type="password"
					id="password"
					bind:value={password}
					placeholder="••••••••"
					class="input-base"
					disabled={loading}
					required
					autocomplete="current-password"
					aria-describedby={error ? 'login-error' : undefined}
				/>
			</div>
			<button
				type="submit"
				class="btn-brand w-full justify-center"
				disabled={loading}
			>
				{#if loading}
					<span class="inline-block animate-spin mr-2">↻</span> Signing in...
				{:else}
					Sign in
				{/if}
			</button>

			<div class="text-center text-sm" style="color: oklch(var(--muted-foreground));">
				<button
					type="button"
					class="hover:underline"
					style="color: oklch(var(--foreground));"
					onclick={onSwitchToRegister}
					disabled={loading}
				>
					Don't have an account? Sign up
				</button>
			</div>
		</form>
	</div>
</Modal> 