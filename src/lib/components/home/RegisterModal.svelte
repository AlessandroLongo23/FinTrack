<script>
    import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';
    
	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToLogin, isInstantTransition } = $props();

    let accountCreated = $state(false);
	let confirmPassword = $state('');
	let loading = $state(false);
	let password = $state('');
	let errorMsg = $state('');
	let email = $state('');

	const handleRegister = async (e) => {
		e.preventDefault();
		loading = true;
		errorMsg = '';

		if (password !== confirmPassword) {
			errorMsg = "Passwords don't match";
			loading = false;
			return;
		}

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
		} catch (error) {
			errorMsg = error.message;
            console.error(error);
		} finally {
			loading = false;
		}
	}
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={false}>
	<div class="grid gap-6 p-6 bg-zinc-50 dark:bg-zinc-900 rounded">
		<div class="flex flex-col space-y-2 text-center">
			<h3 class="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{accountCreated ? 'Account created' : 'Create an account'}</h3>
			<p class="text-sm text-zinc-600 dark:text-zinc-400">{accountCreated ? '' : 'Enter your details to create your account'}</p>
		</div>
		
        {#if accountCreated}
            <div class="p-3 text-sm text-green-500 bg-green-100 dark:bg-green-900/50 rounded">
                Check your email for a verification link
            </div>
        {:else}
            <form class="space-y-4" onsubmit={handleRegister}>
                {#if errorMsg}
                    <div class="p-3 text-sm text-red-500 bg-red-100 dark:bg-red-900/50 rounded">
                        {errorMsg}
                    </div>
                {/if}
                
                <div class="space-y-2">
                    <label for="email" class="text-sm font-medium leading-none text-zinc-900 dark:text-zinc-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Email</label>
                    <input
                        type="email"
                        id="email"
                        bind:value={email}
                        placeholder="m@example.com"
                        class="flex rounded h-10 w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ring-offset-zinc-50 dark:ring-offset-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={loading}
                        required
                        autocomplete="email"
                    />
                </div>
                <div class="space-y-2">
                    <label for="password" class="text-sm font-medium leading-none text-zinc-900 dark:text-zinc-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Password</label>
                    <input
                        type="password"
                        id="password"
                        bind:value={password}
                        placeholder="••••••••"
                        class="flex rounded h-10 w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ring-offset-zinc-50 dark:ring-offset-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={loading}
                        required
                        autocomplete="new-password"
                    />
                </div>
                <div class="space-y-2">
                    <label for="confirm-password" class="text-sm font-medium leading-none text-zinc-900 dark:text-zinc-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Confirm Password</label>
                    <input
                        type="password"
                        id="confirm-password"
                        bind:value={confirmPassword}
                        placeholder="••••••••"
                        class="flex rounded h-10 w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 ring-offset-zinc-50 dark:ring-offset-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={loading}
                        required
                        autocomplete="new-password"
                    />
                </div>
                <button 
                    type="submit" 
                    class="w-full flex flex-row justify-center items-center bg-zinc-900 dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-50 dark:text-zinc-900 h-10 px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 dark:focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50 rounded"
                    disabled={loading}
                >
                    {#if loading}
                        <span class="inline-block animate-spin mr-2">↻</span> Creating account...
                    {:else}
                        Sign Up
                    {/if}
                </button>

                <div class="text-center text-sm">
                    <button 
                        type="button" 
                        class="text-zinc-900 dark:text-zinc-50 hover:underline" 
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