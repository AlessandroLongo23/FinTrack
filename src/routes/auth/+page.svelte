<script lang="ts">
    import { page } from '$app/stores';
    import { goto } from '$app/navigation';
    
    let error = $derived($page.url.searchParams.get('error'));

    const handleReturnDashboard = async () => {
        await goto('/');
    }
</script>

<div class="flex flex-col items-center justify-center min-h-screen bg-zinc-50 dark:bg-zinc-900">
    <div class="w-full max-w-md p-8 space-y-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-lg">
        {#if error}
            <div class="p-4 text-red-700 bg-red-100 rounded-lg">
                <p>{error}</p>
            </div>
        {/if}
        
        <button 
            class="w-full px-4 py-2 text-sm font-medium text-zinc-50 bg-blue-500 rounded-lg hover:bg-blue-600"
            onclick={handleReturnDashboard}
        >
            Return to dashboard
        </button>
    </div>
</div> 