<script lang="ts">
    import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte';
    import { Trash2, X, ArrowRightLeft, ArrowRight } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import { fade } from 'svelte/transition';
    import { onMount } from 'svelte';

    import Modal from '$lib/components/Modal.svelte';

    import type { Transaction } from '$lib/types';

    let { transaction }: { transaction: Transaction } = $props();

    let isDeleteConfirmationModalOpen = $state(false);
    let isAllAccountsView = $derived(!$activeAccount);
    let currency = $derived($accounts.find(a => a.id === transaction.account_id)?.currency);
    
    // Find the source and destination accounts based on the transaction title
    let sourceAccount = $derived.by(() => {
        if (transaction.income) {
            // This is an incoming transfer, extract the source from the title
            const titleParts = transaction.title.split(' ');
            if (titleParts.length >= 3 && titleParts[0] === 'Transfer' && titleParts[1] === 'from') {
                const sourceName = titleParts.slice(2).join(' ');
                return $accounts.find(a => a.name === sourceName);
            }
        } else {
            // This is an outgoing transfer, the source is the current account
            return $accounts.find(a => a.id === transaction.account_id);
        }
        return null;
    });
    
    let destinationAccount = $derived.by(() => {
        if (transaction.income) {
            // This is an incoming transfer, the destination is the current account
            return $accounts.find(a => a.id === transaction.account_id);
        } else {
            // This is an outgoing transfer, extract the destination from the title
            const titleParts = transaction.title.split(' ');
            if (titleParts.length >= 3 && titleParts[0] === 'Transfer' && titleParts[1] === 'to') {
                const destName = titleParts.slice(2).join(' ');
                return $accounts.find(a => a.name === destName);
            }
        }
        return null;
    });
    
    // Extract note if present (assuming format "Note: ...")
    let transferNote = $derived.by(() => {
        if (!transaction.title) return null;
        
        // Check if there's a note in the title
        if (transaction.title.includes(' - Note: ')) {
            return transaction.title.split(' - Note: ')[1];
        }
        return null;
    });
    
    // Clean title without the note
    let cleanTitle = $derived.by(() => {
        if (!transaction.title) return '';
        if (transferNote) {
            return transaction.title.split(' - Note: ')[0];
        }
        return transaction.title;
    });

    const toggleDeleteConfirmationModal = () => {
        isDeleteConfirmationModalOpen = !isDeleteConfirmationModalOpen;
    }
</script>

<div 
    class="flex flex-col w-full p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors duration-200 rounded-lg cursor-pointer border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
>
    <!-- Header with icon and amount -->
    <div class="flex flex-row justify-between items-center w-full mb-3">
        <div class="flex flex-row items-center gap-2">
            <div class="flex items-center justify-center size-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                <ArrowRightLeft class="size-4" />
            </div>
            <div>
                <p class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Money Transfer</p>
                <!-- <p class="text-xs text-zinc-500">{transaction.date}</p> -->
            </div>
        </div>

        <div class="flex flex-row items-center gap-3">
            <p class="text-sm font-medium {transaction.income ? 'text-green-500' : 'text-red-500'}">
                {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[currency as Currency])}
            </p>

            <button 
                onclick={(e) => { toggleDeleteConfirmationModal(); e.stopPropagation(); }}
                class="size-7 flex items-center justify-center rounded-md text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
            >
                <Trash2 class="size-4"/>
            </button>
        </div>
    </div>
    
    <!-- Transfer visualization -->
    <div class="flex flex-row items-center justify-between px-4 py-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <!-- Source account -->
        <div class="flex flex-col items-start">
            <p class="text-xs text-zinc-500 mb-1">From {sourceAccount?.currency}</p>
            <div class="flex flex-row items-center gap-1.5">
                <div class="size-2 rounded-full" style="background-color: {sourceAccount?.hex_color || '#6366f1'};"></div>
                <p class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{sourceAccount?.name || 'Unknown Account'}</p>
            </div>
        </div>
        
        <!-- Arrow -->
        <div class="mx-2">
            <ArrowRight class="size-5 text-indigo-400" />
        </div>
        
        <!-- Destination account -->
        <div class="flex flex-col items-end">
            <p class="text-xs text-zinc-500 mb-1">To {destinationAccount?.currency}</p>
            <div class="flex flex-row items-center gap-1.5">
                <div class="size-2 rounded-full" style="background-color: {destinationAccount?.hex_color || '#6366f1'};"></div>
                <p class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{destinationAccount?.name || 'Unknown Account'}</p>
            </div>
        </div>
    </div>
    
    <!-- Note if present -->
    {#if transferNote}
        <div class="px-3 py-2 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-100 dark:border-amber-900/50">
            <p class="text-xs text-amber-800 dark:text-amber-400">{transferNote}</p>
        </div>
    {/if}
</div>

<Modal isOpen={isDeleteConfirmationModalOpen} onClose={toggleDeleteConfirmationModal} title="Delete transaction">
    <div class="flex flex-col p-6">
        <div class="flex flex-col gap-4">
            <p class="text-lg font-medium">Delete Transfer</p>
            <p class="text-zinc-500">Are you sure you want to delete this transfer? This will remove both the withdrawal and deposit transactions.</p>
            <div class="p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md">
                <p class="text-sm text-amber-700 dark:text-amber-400">
                    <strong>Note:</strong> This will affect the balance of both accounts involved in the transfer.
                </p>
            </div>
        </div>

        <div class="flex flex-row justify-end gap-2 mt-4">
            <button
                onclick={toggleDeleteConfirmationModal}
                class="px-4 py-2 rounded-md text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 transition-colors duration-200"
            >
                Cancel
            </button>
            <button
                onclick={() => deleteTransaction(transaction)}
                class="px-4 py-2 rounded-md text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors duration-200"
            >
                Delete
            </button>
        </div>
    </div>
</Modal> 