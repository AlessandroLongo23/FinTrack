<script>
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance.js';
    import { transactions } from '$lib/stores/transactions.js';
    import { accounts, activeAccount } from '$lib/stores/accounts.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { currencies, baseCurrency } from '$lib/stores/currency.js';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte.js';
    import { ListFilter, Receipt } from 'lucide-svelte';

    let { selectedCategory } = $props();
    
    // Local date formatting function
    function formatDate(date) {
        if (!date || isNaN(date.getTime())) {
            return 'Invalid date';
        }
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    }
    
    function isValidDate(date) {
        return date instanceof Date && !isNaN(date.getTime());
    }
    
    function getTimeFrameLabel() {
        if (!$selectedTimeFrame) return '';
        
        if ($selectedTimeFrame.label) {
            return $selectedTimeFrame.label;
        }
        
        let startDate = null;
        let endDate = null;
        
        try {
            startDate = $selectedTimeFrame.start ? new Date($selectedTimeFrame.start) : null;
            endDate = $selectedTimeFrame.end ? new Date($selectedTimeFrame.end) : null;
        } catch (e) {
            return 'Selected period';
        }
        
        if (isValidDate(startDate) && isValidDate(endDate)) {
            return formatDate(startDate) + ' - ' + formatDate(endDate);
        }
        
        return 'Selected period';
    }
    
    let filteredTransactions = $derived(() => {
        if (!selectedCategory) return [];
        
        console.log("Full transactions sample:", $transactions.slice(0, 3));
        console.log("Selected category:", selectedCategory);
        
        let filtered = $transactions.filter(transaction => {
            return (transaction.categoryId === selectedCategory.id) || 
                   (transaction.category_id === selectedCategory.id) ||
                   (transaction.category_name === selectedCategory.name);
        });
        
        console.log(`Found ${filtered.length} transactions for category: ${selectedCategory.name}`);
        console.log("Sample transaction dates:", filtered.slice(0, 3).map(t => t.date));
        
        // Filter by active account if one is selected
        if ($activeAccount) {
            console.log(`Filtering by account: ${$activeAccount.name}`);
            
            filtered = filtered.filter(transaction => {
                return (transaction.accountId === $activeAccount.id) || 
                       (transaction.account_id === $activeAccount.id);
            });
            
            console.log(`After account filtering: ${filtered.length} transactions remain`);
        }
        
        // Filter by time frame if one is selected
        if ($selectedTimeFrame) {
            let startDate = null;
            let endDate = null;
            
            try {
                if ($selectedTimeFrame.start) {
                    if (typeof $selectedTimeFrame.start === 'string') {
                        startDate = new Date($selectedTimeFrame.start);
                    } else {
                        startDate = $selectedTimeFrame.start;
                    }
                }
                
                if ($selectedTimeFrame.end) {
                    if (typeof $selectedTimeFrame.end === 'string') {
                        endDate = new Date($selectedTimeFrame.end);
                    } else {
                        endDate = $selectedTimeFrame.end;
                    }
                }
            } catch (e) {
                console.error("Error parsing dates:", e);
            }
            
            if (startDate && endDate && isValidDate(startDate) && isValidDate(endDate)) {
                const startStr = startDate.toISOString().split('T')[0]; // Convert to YYYY-MM-DD
                const endStr = endDate.toISOString().split('T')[0];     // Convert to YYYY-MM-DD

                console.log(`Filtering transactions from ${startStr} to ${endStr}`);
                
                filtered = filtered.filter(transaction => {
                    // Transaction dates are stored as YYYY-MM-DD strings
                    const transactionDateStr = transaction.date;
                    
                    // Simple string comparison works for YYYY-MM-DD format
                    const isInRange = transactionDateStr >= startStr && transactionDateStr <= endStr;
                    return isInRange;
                });
                
                console.log(`After time filtering: ${filtered.length} transactions remain`);
            }
        }
        
        // Sort by date (newest first)
        return filtered.sort((a, b) => {
            try {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                
                if (isValidDate(dateA) && isValidDate(dateB)) {
                    return dateB.getTime() - dateA.getTime();
                }
                
                // If either date is invalid, keep the original order
                return 0;
            } catch (e) {
                return 0;
            }
        });
    });
    
    function getAccountName(accountId) {
        const foundAccount = $accounts?.find(account => account.id === accountId);
        return foundAccount ? foundAccount.name : '';
    }
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-2 border-b">
        <div class="flex flex-row items-center gap-2 ps-4">
            <Receipt class="size-5 text-zinc-900 dark:text-zinc-100" />
            <p class="{widgetTitleStyle}">{selectedCategory ? selectedCategory.name : 'Category'} Transactions</p>
        </div>
        
        {#if $selectedTimeFrame}
            <div class="flex items-center gap-2 px-3 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800">
                <ListFilter class="size-4 text-zinc-500" />
                <span class="text-xs text-zinc-700 dark:text-zinc-300">
                    {getTimeFrameLabel()}
                </span>
            </div>
        {/if}
    </div>

    <div class="flex flex-col h-full overflow-y-auto">
        {#if filteredTransactions.length > 0}
            <div class="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
                {#each filteredTransactions as transaction (transaction.id)}
                    <div class="flex flex-row items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors">
                        <div class="flex flex-col">
                            <div class="flex items-center gap-2">
                                <p class="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                    {transaction.description}
                                </p>
                                
                                {#if $activeAccount === null}
                                    <span class="text-xs px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-full">
                                        {getAccountName(transaction.accountId)}
                                    </span>
                                {/if}
                            </div>
                            
                            <p class="text-xs text-zinc-500">
                                {formatDate(new Date(transaction.date))}
                            </p>
                        </div>
                        
                        <p class="text-sm font-medium {transaction.amount < 0 ? 'text-red-600 dark:text-red-500' : 'text-green-600 dark:text-green-500'}">
                            {@html formatAmount(transaction.amount, currencies[transaction.currency || $baseCurrency])}
                        </p>
                    </div>
                {/each}
            </div>
        {:else if selectedCategory}
            <div class="flex flex-col items-center justify-center h-full">
                <p class="text-zinc-500 dark:text-zinc-400">No transactions found</p>
                {#if $selectedTimeFrame}
                    <p class="text-sm text-zinc-400 dark:text-zinc-500 mt-2">Try selecting a different time period</p>
                {/if}
            </div>
        {:else}
            <div class="flex flex-col items-center justify-center h-full">
                <p class="text-zinc-500 dark:text-zinc-400">Select a category to view transactions</p>
            </div>
        {/if}
    </div>
</div> 