<script lang="ts">
    import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';

	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToLogin, isInstantTransition }: { isOpen: boolean; onClose: () => void; onSwitchToLogin: () => void; isInstantTransition: boolean } = $props();

    let accountCreated = $state(false);
	let confirmPassword = $state('');
	let loading = $state(false);
	let password = $state('');
	let errorMsg = $state('');
	let email = $state('');

	const handleRegister = async (e: Event) => {
		e.preventDefault();
		loading = true;
		errorMsg = '';

		if (password !== confirmPassword) {
			errorMsg = "Passwords don't match";
			loading = false;
			return;
		}

		if (!supabase) return;

		try {
			const { data: existingUser } = await supabase
				.from('users')
				.select('id')
				.eq('email', email)
				.single();

			if (existingUser) {
				throw new Error('An account with this email already exists');
			}

			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: {
					emailRedirectTo: `${window.location.origin}/auth/callback`
				}
			});

			if (error) throw error;

			if (data.user) {
                accountCreated = true;
			}
		} catch (error: unknown) {
			errorMsg = (error as Error).message;
            console.error(error);
		} finally {
			loading = false;
		}
	}
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={true} title="Create an account">
    <div class="card overflow-hidden">
        <div class="card-header flex-col items-start gap-1">
            <p class="section-title text-lg">{accountCreated ? 'Account created' : 'Create an account'}</p>
            {#if !accountCreated}
                <p class="text-sm" style="color: oklch(var(--muted-foreground));">Enter your details to create your account</p>
            {/if}
        </div>

        {#if accountCreated}
            <div class="p-6">
                <div class="badge-success w-full justify-center py-3">
                    Check your email for a verification link
                </div>
            </div>
        {:else}
            <form class="flex flex-col gap-4 p-6" onsubmit={handleRegister}>
                {#if errorMsg}
                    <div class="warning-box" style="background-color: oklch(var(--danger-bg)); border-color: oklch(var(--danger) / 0.3); color: oklch(var(--danger-foreground));">
                        {errorMsg}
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
                        autocomplete="new-password"
                    />
                </div>
                <div class="form-group">
                    <label for="confirm-password" class="label-base">Confirm Password</label>
                    <input
                        type="password"
                        id="confirm-password"
                        bind:value={confirmPassword}
                        placeholder="••••••••"
                        class="input-base"
                        disabled={loading}
                        required
                        autocomplete="new-password"
                    />
                </div>
                <button
                    type="submit"
                    class="btn-brand w-full justify-center"
                    disabled={loading}
                >
                    {#if loading}
                        <span class="inline-block animate-spin mr-2">↻</span> Creating account...
                    {:else}
                        Sign Up
                    {/if}
                </button>

                <div class="text-center text-sm" style="color: oklch(var(--muted-foreground));">
                    <button
                        type="button"
                        class="hover:underline"
                        style="color: oklch(var(--foreground));"
                        onclick={onSwitchToLogin}
                        disabled={loading}
                    >
                        Already have an account? Sign in
                    </button>
                </div>
            </form>
        {/if}
    </div>
</Modal> 