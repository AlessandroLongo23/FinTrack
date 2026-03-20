<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    
    let error = $state('');
    let loading = $state(false);
    let confirmationUrl = $derived($page.url.searchParams.get('confirmation_url'));
    
    const handleConfirmation = async () => {
        if (!confirmationUrl) return;
        try {
            loading = true;
            const response = await fetch(confirmationUrl, {
                method: 'GET',
                redirect: 'follow',
                credentials: 'include'
            });

            if (!response.ok) {
                throw new Error('Verification failed');
            }

            await goto('/auth/callback');
        } catch (e) {
            error = 'Failed to verify email. Please try again.';
            console.error('Verification error:', e);
        } finally {
            loading = false;
        }
    }
</script>

<div class="flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-900">
    <div class="w-full max-w-md p-8 space-y-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-lg">
        <div class="flex flex-col space-y-2 text-center">
            <p class="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                Confirm Your Email
            </p>
            <p class="text-sm text-zinc-500">Click the button below to confirm your email address</p>
            
            {#if error}
                <div class="p-4 text-sm text-red-700 bg-red-100 rounded-lg">
                    {error}
                </div>
            {/if}
            
            <button 
                onclick={handleConfirmation}
                disabled={loading || !confirmationUrl}
                class="w-full px-4 py-2 text-sm font-medium text-zinc-50 bg-blue-500 rounded-lg hover:bg-blue-600 disabled:opacity-50"
            >
                {#if loading}
                    Confirming...
                {:else}
                    Confirm Email
                {/if}
            </button>
        </div>
    </div>
</div>