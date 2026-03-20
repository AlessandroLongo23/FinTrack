<script lang="ts">
    import { transactions } from '$lib/stores/transactions';
    import { addTransaction } from '$lib/utils/transactions.svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { exchangeRates, fetchExchangeRates } from '$lib/stores/exchangeRates';
    import { Plus, X, Triangle, ArrowRightLeft } from 'lucide-svelte';
    import { categories } from '$lib/stores/categories';
    import { fade } from 'svelte/transition';
    import { onMount } from 'svelte';
    import { Currency } from '$lib/types'
    import type { Transaction } from '$lib/types';

    import Modal from '$lib/components/Modal.svelte';

    let isLoading: boolean = $state(false);
    let isOpen: boolean = $state(false);
    let activeTab: string = $state('transaction');
    let isLoadingRates: boolean = $state(false);
    
    let suggestions: Transaction[] = $state([]);
    let showSuggestions: boolean = $state(false);
    let showCategorySuggestions = $state(false);
    let showSubcategorySuggestions: boolean = $state(false);
    
    let amount: number = $state(0);
    let title: string = $state('');
    let date: string = $state(new Date().toISOString().split('T')[0]);
    let isIncome: boolean = $state(false);
    let category_id: string = $derived.by(() => {
        if (category_name && subcategory_name) {
            const cat = $categories
                .find(
                    c => c.name.toLowerCase() === category_name.toLowerCase() && 
                    (c.subcategory_name?.toLowerCase() === subcategory_name.toLowerCase() || ''));
            return cat?.id || '';
        } else if (category_name) {
            return $categories
                .find(c => c.name.toLowerCase() === category_name.toLowerCase())?.id || '';
        }
        return '';
    });
    let category_name: string = $state('');
    let subcategory_name: string = $state('');

    let fromAccount: string = $state($activeAccount?.id || '');
    let toAccount: string = $state('');
    let transferAmount: number = $state(0);
    let receivingAmount: number = $state(0);
    let transferDate: string = $state(new Date().toISOString().split('T')[0]);
    let transferNote: string = $state('');
    let availableAccounts = $derived($accounts.filter(a => a.id !== fromAccount));
    let isEditingReceivingAmount: boolean = $state(false);

    let fromCurrency: Currency = $derived(fromAccount ? $accounts.find(a => a.id === fromAccount)?.currency as Currency : Currency.EUR);
    let toCurrency: Currency = $derived(toAccount ? $accounts.find(a => a.id === toAccount)?.currency as Currency : Currency.EUR);
    let differentCurrencies: boolean = $derived(fromCurrency && toCurrency && fromCurrency !== toCurrency);

    let transaction: Transaction = $derived({
        id: '',
        account_id: $activeAccount?.id || '',
        amount: amount,
        title: title,
        date: date,
        income: isIncome,
        category_id: category_id,
        hex_color: isIncome ? '#22c55e' : '#ef4444',
    });

    let filteredCategories = $derived(
        $categories.filter(c => c.name.toLowerCase().includes(category_name.toLowerCase()))
    );

    let filteredSubcategories = $derived(
        $categories
            .filter(c => c.name.toLowerCase().includes(category_name.toLowerCase()))
            .filter(c => c.subcategory_name?.toLowerCase().includes(subcategory_name.toLowerCase()))
    );

    const handleTitleInput = (e: Event) => {
        title = (e.target as HTMLInputElement).value;

        if (title.length >= 3) {
            const uniqueSuggestions = [...new Set(
                $transactions
                    .filter(t => t.title.toLowerCase().includes(title.toLowerCase()))
                    .map(t => t.title)
            )];

            suggestions = uniqueSuggestions
                .map(title => $transactions.find(t => t.title === title))
                .filter(t => t !== undefined)
                .slice(0, 5);

            showSuggestions = suggestions.length > 0;
        } else {
            showSuggestions = false;
        }
    };

    const selectSuggestion = (suggestion: Transaction) => {
        title = suggestion.title;
        amount = suggestion.amount;
        isIncome = suggestion.income;
        
        const cat = $categories.find(c => c.id === suggestion.category_id);
        category_name = cat?.name || '';
        subcategory_name = cat?.subcategory_name || '';
        showSuggestions = false;
    };

    const toggleModal = () => {
        isOpen = !isOpen;
        resetForms();
    };

    const resetForms = () => {
        // Reset transaction form
        showSuggestions = false;
        amount = 0;
        title = '';
        date = new Date().toISOString().split('T')[0];
        isIncome = false;
        category_name = '';
        subcategory_name = '';
        
        // Reset transfer form
        fromAccount = $activeAccount?.id || '';
        toAccount = '';
        transferAmount = 0;
        receivingAmount = 0;
        transferDate = new Date().toISOString().split('T')[0];
        transferNote = '';
        isEditingReceivingAmount = false;
    };

    const handleTransactionSubmit = async (e: Event) => {
        e.preventDefault();
        isLoading = true;
        await addTransaction(transaction);
        isLoading = false;
        isOpen = false;
        resetForms();
    };

    const handleTransferSubmit = async (e: Event) => {
        e.preventDefault();
        isLoading = true;
        
        // Get account names for better readability
        const fromAccountName: string | undefined = $accounts.find(a => a.id === fromAccount)?.name;
        const toAccountName: string | undefined = $accounts.find(a => a.id === toAccount)?.name;
        
        // Create title with optional note
        const baseOutgoingTitle: string = `Transfer to ${toAccountName}`;
        const baseIncomingTitle: string = `Transfer from ${fromAccountName}`;
        
        const outgoingTitle: string = transferNote ? `${baseOutgoingTitle} - Note: ${transferNote}` : baseOutgoingTitle;
        const incomingTitle: string = transferNote ? `${baseIncomingTitle} - Note: ${transferNote}` : baseIncomingTitle;
        
        // Create withdrawal transaction from source account
        const withdrawalTransaction: Transaction = {
            id: '',
            account_id: fromAccount,
            amount: transferAmount,
            title: outgoingTitle,
            date: transferDate,
            income: false,
            category_id: $categories.find(c => c.name === 'Transfers')?.id || '',
        };
        
        const depositTransaction: Transaction = {
            id: '',
            account_id: toAccount,
            amount: differentCurrencies ? receivingAmount : transferAmount,
            title: incomingTitle,
            date: transferDate,
            income: true,
            category_id: $categories.find(c => c.name === 'Transfers')?.id || '',
        };
        
        // Add both transactions
        await addTransaction(withdrawalTransaction);
        await addTransaction(depositTransaction);
        
        isLoading = false;
        isOpen = false;
        resetForms();
    };

    const formatAmount = (e: Event, field = 'transaction') => {
        let value = (e.target as HTMLInputElement).value;
        value = value.replace(/[^\d.,]/g, '');
        value = value.replace(',', '.');

        const parts = value.split('.');
        if (parts.length > 2) {
            value = parts[0] + '.' + parts.slice(1).join('');
        }

        if (parts[1]?.length > 2) {
            value = parts[0] + '.' + parts[1].slice(0, 2);
        }

        if (field === 'transaction') {
            amount = parseFloat(value);
        } else if (field === 'transfer') {
            transferAmount = parseFloat(value);
            if (differentCurrencies && !isEditingReceivingAmount) {
                updateReceivingAmount();
            }
        } else if (field === 'receiving') {
            receivingAmount = parseFloat(value);
            if (differentCurrencies) {
                updateTransferAmount();
            }
        }
    };

    const convertCurrency = (amount: number, fromCurrency: Currency, toCurrency: Currency) => {
        if (!amount || fromCurrency === toCurrency) {
            return amount;
        }
        
        // If we don't have exchange rates yet, return the original amount
        if (!$exchangeRates || Object.keys($exchangeRates).length === 0) {
            return amount;
        }

        // Check if we have rates for both currencies
        if (!$exchangeRates[fromCurrency] && fromCurrency !== Currency.EUR) {
            console.warn(`Exchange rate not available for ${fromCurrency}`);
            return amount;
        }

        if (!$exchangeRates[toCurrency] && toCurrency !== Currency.EUR) {
            console.warn(`Exchange rate not available for ${toCurrency}`);
            return amount;
        }

        // The API uses EUR as the base currency
        if (toCurrency === Currency.EUR) {
            return amount / $exchangeRates[fromCurrency];
        }
        
        if (fromCurrency === Currency.EUR) {
            return amount * $exchangeRates[toCurrency];
        }
        
        // Convert from source currency to EUR, then from EUR to target currency
        const amountInEUR = amount / $exchangeRates[fromCurrency];
        return amountInEUR * $exchangeRates[toCurrency];
    };

    const updateReceivingAmount = () => {
        if (!fromCurrency || !toCurrency || !transferAmount) {
            receivingAmount = 0;
            return;
        }

        const converted = convertCurrency(transferAmount, fromCurrency, toCurrency);
        receivingAmount = converted || 0;
    };

    const updateTransferAmount = () => {
        if (!fromCurrency || !toCurrency || !receivingAmount) {
            transferAmount = 0;
            return;
        }

        const converted = convertCurrency(receivingAmount, toCurrency, fromCurrency);
        transferAmount = converted || 0;
    };

    const setEditingField = (field: string, value: boolean) => {
        isEditingReceivingAmount = field === 'receiving';
    };

    const switchTab = (tab: string) => {
        activeTab = tab;
    };

    const getExchangeRate = (fromCurrency: Currency, toCurrency: Currency): number | null => {
        if (fromCurrency === toCurrency) return 1;
        if (!$exchangeRates || Object.keys($exchangeRates).length === 0) return null;
        
        // Check if we have rates for both currencies
        if (!$exchangeRates[fromCurrency] && fromCurrency !== Currency.EUR) {
            return null;
        }

        if (!$exchangeRates[toCurrency] && toCurrency !== Currency.EUR) {
            return null;
        }
        
        if (toCurrency === Currency.EUR) {
            return 1 / $exchangeRates[fromCurrency];
        }
        
        if (fromCurrency === Currency.EUR) {
            return $exchangeRates[toCurrency];
        }
        
        // Convert from source currency to EUR, then from EUR to target currency
        const rateToEUR = 1 / $exchangeRates[fromCurrency];
        const rateFromEURToTarget = $exchangeRates[toCurrency];
        return rateToEUR * rateFromEURToTarget;
    };

    $effect(() => {
        if (differentCurrencies && transferAmount && !isEditingReceivingAmount) {
            updateReceivingAmount();
        }
    });

    $effect(() => {
        if (differentCurrencies && receivingAmount && isEditingReceivingAmount) {
            updateTransferAmount();
        }
    });

    onMount(async () => {
        if (!$exchangeRates || Object.keys($exchangeRates).length === 0) {
            isLoadingRates = true;
            await fetchExchangeRates();
            isLoadingRates = false;
        }
    });
</script>

<button onclick={toggleModal} class="flex flex-row items-center gap-4 bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md transition-colors duration-200">
    <p class="text-sm">Activity</p>
    <Plus class="size-5"/>
</button>

<Modal isOpen={isOpen} onClose={toggleModal}>
    <div class="flex items-center justify-between px-6 py-4 border-b">
        <p class="text-lg font-semibold">New Activity</p>
        <button onclick={toggleModal} class="rounded-full p-2.5 hover:bg-muted transition-colors">
            <X class="size-4" />
        </button>
    </div>

    <div class="border-b">
        <div class="flex">
            <button 
                class="px-6 py-3 text-sm font-medium border-b-2 transition-colors {activeTab === 'transaction' ? 'border-indigo-500 text-indigo-500' : 'border-transparent hover:border-zinc-300 dark:hover:border-zinc-700'}"
                onclick={() => switchTab('transaction')}
            >
                Transaction
            </button>
            <button 
                class="px-6 py-3 text-sm font-medium border-b-2 transition-colors {activeTab === 'transfer' ? 'border-indigo-500 text-indigo-500' : 'border-transparent hover:border-zinc-300 dark:hover:border-zinc-700'}"
                onclick={() => switchTab('transfer')}
            >
                Transfer
            </button>
        </div>
    </div>

    {#if activeTab === 'transaction'}
        <form onsubmit={handleTransactionSubmit} class="p-6 space-y-6">
            <div class="space-y-2 relative">
                <label for="title" class="text-sm font-medium">Title</label>
                <input 
                    type="text" 
                    id="title" 
                    placeholder="Enter title" 
                    value={title}
                    oninput={handleTitleInput}
                    required
                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                />
                
                {#if showSuggestions}
                    <div 
                        class="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg"
                        transition:fade={{ duration: 100 }}
                    >
                        {#each suggestions as suggestion}
                            {@const category = $categories.find(c => c.id === suggestion.category_id)}
                            <button
                                type="button"
                                onclick={() => selectSuggestion(suggestion)}
                                class="w-full px-3 py-2 text-left hover:bg-muted transition-colors flex flex-col gap-1"
                            >
                                <span class="font-medium">{suggestion.title}</span>
                                <div class="flex flex-row items-center w-full justify-between text-sm text-zinc-900 dark:text-zinc-100">
                                    <p>{category?.name}</p>
                                    <p class={suggestion.income ? 'text-green-500' : 'text-red-500'}>
                                        {suggestion.income ? '+' : '-'}{Math.abs(suggestion.amount).toFixed(2)} {currencySymbolsMap[$activeAccount?.currency as Currency]}
                                    </p>
                                </div>
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>

            <div class="flex flex-row gap-4 w-full">
                <div class="flex flex-col gap-2">
                    <label for="type" class="text-sm font-medium">Type</label>
                    <div class="flex flex-row items-center gap-1 p-1 bg-muted rounded-lg">
                        <button 
                            type="button"
                            onclick={() => isIncome = false}
                            class="flex flex-row gap-2 items-center px-4 py-2 rounded-md text-sm font-medium transition-colors {!isIncome ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
                        >
                            Expense
                            <Triangle class="size-3 rotate-180 text-transparent fill-red-500" />
                        </button>
                        <button 
                            type="button"
                            onclick={() => isIncome = true}
                            class="flex flex-row gap-2 items-center px-4 py-2 rounded-md text-sm font-medium transition-colors {isIncome ? 'bg-background shadow-sm' : 'hover:bg-background/50'}"
                        >
                            Income
                            <Triangle class="size-3 text-transparent fill-green-500" />
                        </button>
                    </div>
                </div>

                <div class="flex flex-col gap-2 flex-1">
                    <label for="amount" class="text-sm font-medium">Amount</label>
                    <div class="flex flex-row items-center gap-2">
                        <input 
                            type="text"
                            id="amount" 
                            inputmode="decimal"
                            placeholder="0.00" 
                            bind:value={amount}
                            oninput={(e) => formatAmount(e, 'transaction')}
                            required
                            class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                        />
                        <p class="ms-2 font-medium">{currencySymbolsMap[$activeAccount?.currency as Currency]}</p>
                    </div>
                </div>
            </div>

            <div class="space-y-2">
                <label for="date" class="text-sm font-medium">Date</label>
                <input 
                    type="date" 
                    id="date" 
                    bind:value={date}
                    required
                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                />
            </div>

            <div class="flex flex-row gap-4 w-full">
                <div class="space-y-2 w-full relative">
                    <label for="category" class="text-sm font-medium">Category</label>
                    <input 
                        type="text"
                        id="category"
                        placeholder="Enter or select category"
                        bind:value={category_name}
                        onfocus={() => showCategorySuggestions = true}
                        onblur={() => setTimeout(() => showCategorySuggestions = false, 200)}
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    />
                    
                    {#if showCategorySuggestions && filteredCategories.length > 0}
                        <div class="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-48 overflow-y-auto">
                            {#each filteredCategories as category}
                                <button
                                    type="button"
                                    onclick={() => {
                                        category_name = category.name;
                                        showCategorySuggestions = false;
                                    }}
                                    class="w-full px-3 py-2 text-left hover:bg-muted transition-colors"
                                >
                                    {category.name}
                                </button>
                            {/each}
                        </div>
                    {/if}
                </div>

                {#if category_name}
                    <div class="space-y-2 w-full relative" transition:fade={{ duration: 200 }}>
                        <label for="subcategory" class="text-sm font-medium">Subcategory</label>
                        <input 
                            type="text"
                            id="subcategory"
                            placeholder="Enter or select subcategory"
                            bind:value={subcategory_name}
                            onfocus={() => showSubcategorySuggestions = true}
                            onblur={() => setTimeout(() => showSubcategorySuggestions = false, 200)}
                            class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                        />
                        
                        {#if showSubcategorySuggestions && filteredSubcategories.length > 0}
                            <div class="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-48 overflow-y-auto">
                                {#each filteredSubcategories as category}
                                    <button
                                        type="button"
                                        onclick={() => {
                                            subcategory_name = category.subcategory_name;
                                            showSubcategorySuggestions = false;
                                        }}
                                        class="w-full px-3 py-2 text-left hover:bg-muted transition-colors"
                                    >
                                        {category.subcategory_name}
                                    </button>
                                {/each}
                            </div>
                        {/if}
                    </div>
                {/if}
            </div>

            <div class="pt-4 border-t">
                <button 
                    type="submit" 
                    class="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-2.5 rounded-md font-medium transition-colors {isLoading ? 'opacity-50 cursor-not-allowed' : ''}"
                    disabled={isLoading}
                >
                    {isLoading ? 'Adding...' : 'Add Transaction'}
                </button>
            </div>
        </form>
    {:else}
        <form onsubmit={handleTransferSubmit} class="p-6 space-y-6">
            <div class="flex flex-row gap-4 w-full">
                <div class="space-y-2 w-full">
                    <label for="fromAccount" class="text-sm font-medium">From Account</label>
                    <select 
                        id="fromAccount"
                        bind:value={fromAccount}
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    >
                        {#each $accounts as account}
                            <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                        {/each}
                    </select>
                </div>

                <div class="flex items-center justify-center pt-6">
                    <ArrowRightLeft class="size-5 text-zinc-500" />
                </div>

                <div class="space-y-2 w-full">
                    <label for="toAccount" class="text-sm font-medium">To Account</label>
                    <select 
                        id="toAccount"
                        bind:value={toAccount}
                        required
                        class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                    >
                        <option value="" disabled>Select account</option>
                        {#each availableAccounts as account}
                            <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                        {/each}
                    </select>
                </div>
            </div>

            <div class="flex flex-row gap-4 w-full">
                <div class="flex flex-col gap-2 w-full">
                    <label for="transferAmount" class="text-sm font-medium">Amount to Send</label>
                    <div class="flex flex-row items-center gap-2">
                        <input 
                            type="text"
                            id="transferAmount" 
                            inputmode="decimal"
                            placeholder="0.00" 
                            bind:value={transferAmount}
                            oninput={(e) => formatAmount(e, 'transfer')}
                            onfocus={() => setEditingField('transfer', true)}
                            required
                            class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                        />
                        <p class="ms-2 font-medium">
                            {fromAccount ? currencySymbolsMap[$accounts.find(a => a.id === fromAccount)?.currency as Currency] : ''}
                        </p>
                    </div>
                </div>

                {#if differentCurrencies}
                    <div class="flex flex-col gap-2 w-full" transition:fade={{ duration: 200 }}>
                        <label for="receivingAmount" class="text-sm font-medium">Amount to Receive</label>
                        <div class="flex flex-row items-center gap-2">
                            <input 
                                type="text"
                                id="receivingAmount" 
                                inputmode="decimal"
                                placeholder="0.00" 
                                bind:value={receivingAmount}
                                oninput={(e) => formatAmount(e, 'receiving')}
                                onfocus={() => setEditingField('receiving', true)}
                                required
                                class="w-full px-3 py-2 text-right bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                            />
                            <p class="ms-2 font-medium">
                                {toAccount ? currencySymbolsMap[$accounts.find(a => a.id === toAccount)?.currency as Currency] : ''}
                            </p>
                        </div>
                        <p class="text-xs text-zinc-500 mt-1">
                            {#if isLoadingRates}
                                Loading exchange rates...
                            {:else if getExchangeRate(fromCurrency, toCurrency) !== null}
                                Exchange rate: 1 {fromCurrency} = {getExchangeRate(fromCurrency, toCurrency)?.toFixed(4)} {toCurrency}
                            {:else}
                                Exchange rate information unavailable
                            {/if}
                        </p>
                    </div>
                {/if}
            </div>

            <div class="space-y-2">
                <label for="transferNote" class="text-sm font-medium">Note (Optional)</label>
                <input 
                    type="text" 
                    id="transferNote" 
                    placeholder="Add a note for this transfer" 
                    bind:value={transferNote}
                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                />
            </div>

            <div class="space-y-2">
                <label for="transferDate" class="text-sm font-medium">Date</label>
                <input 
                    type="date" 
                    id="transferDate" 
                    bind:value={transferDate}
                    required
                    class="w-full px-3 py-2 bg-background border rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-input"
                />
            </div>

            {#if differentCurrencies}
                <div class="p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md">
                    <p class="text-sm text-amber-700 dark:text-amber-400">
                        <strong>Note:</strong> You're transferring between accounts with different currencies. 
                        The amounts will be recorded in each account's native currency.
                    </p>
                </div>
            {/if}

            <div class="pt-4 border-t">
                <button 
                    type="submit" 
                    class="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-2.5 rounded-md font-medium transition-colors {isLoading ? 'opacity-50 cursor-not-allowed' : ''}"
                    disabled={isLoading || !fromAccount || !toAccount}
                >
                    {isLoading ? 'Processing...' : 'Transfer Money'}
                </button>
            </div>
        </form>
    {/if}
</Modal> 