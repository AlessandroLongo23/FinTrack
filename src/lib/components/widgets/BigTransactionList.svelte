<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte';
    import { copyTarget } from '$lib/stores/copyTransaction.svelte';
    import { transactions } from '$lib/stores/transactions';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { categories } from '$lib/stores/categories';
    import { List, Triangle, Trash2, Copy, SquarePen, X, ArrowRightLeft, SlidersHorizontal } from 'lucide-svelte';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { fly } from 'svelte/transition';
    import { onMount } from 'svelte';
    import { Currency, type Transaction, type TransactionTableFilters, type TransactionFilterColumn } from '$lib/types';
    import {
        DateFilterPresets,
        DateFilterType,
        AmountFilterType,
        AmountComparisonOperator,
        type AmountComparison,
        encodeDatePresetFilter,
        DATE_FILTER_PRESET_PREFIX,
        TRANSACTION_DATE_PRESET_OPTIONS,
        DATE_FILTER_PRESET_LABEL,
        TransactionDirectionFilter,
    } from '$lib/stores/filters.svelte';

    import Searchbar from '$lib/components/widgets/Searchbar.svelte';
    import Modal from '$lib/components/Modal.svelte';
    import Pagination from '$lib/components/widgets/Pagination.svelte';

    let processedTransactions: Transaction[] = $state([]);

    let filters = $state<TransactionTableFilters>({
        date: '',
        name: '',
        category: '',
        subcategory: '',
        account: '',
        amount: '',
        type: TransactionDirectionFilter.ALL,
    });

    let activeFilters = $derived(
        (Object.entries(filters) as [keyof TransactionTableFilters, string][])
            .filter(([, value]) => value !== '')
            .map(([key]) => key)
    );

    let dateFilterType: DateFilterType = $state(DateFilterType.CONTAINS);
    
    interface DateRange {
        start: Date | null;
        end: Date | null;
    }
    let dateRange: DateRange = $state({
        start: null,
        end: null
    });
    let exactDate: Date | null = $state(null);
    let dateFilterPreset: DateFilterPresets = $state(DateFilterPresets.NONE);

    let amountFilterType: AmountFilterType = $state(AmountFilterType.CONTAINS);
    let amountRange: { min: string; max: string } = $state({
        min: '',
        max: '',
    });
    let exactAmount: number | null = $state(null);
    let amountComparison: AmountComparison = $state({
        operator: AmountComparisonOperator.GREATER_THAN,
        value: 0
    });

    let isLoaded: boolean = $state(false);
    let openFilterDropdown: TransactionFilterColumn | null = $state(null);

    let uniqueAccounts = $derived.by(() => {
        return $accounts?.map(a => a.name) || [];
    });

    let filteredTransactions = $derived.by(() => {
        if (!searchStore.query) {
            return processedTransactions;
        }

        const query: string = searchStore.query.toLowerCase();

        const matchingTransactions: Transaction[] = processedTransactions.filter((transaction) =>
            transaction.title?.toLowerCase().includes(query) ||
            $categories.find(c => c.id === transaction.category_id)?.name?.toLowerCase().includes(query) ||
            $categories.find(c => c.id === transaction.category_id)?.subcategory_name?.toLowerCase().includes(query) ||
            transaction.amount.toString().includes(query)
        );
                
        if (matchingTransactions.length > 0) {
            return matchingTransactions;
        }
        
        return [];
    });

    let flattenedTransactions = $derived.by(() => {
        if (!filteredTransactions) return [];
        
        const flattened: Transaction[] = [];
        for (const transaction of filteredTransactions) {
            flattened.push(transaction);
        }
        
        return flattened.sort((a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime());
    });

    let filteredFlattenedTransactions = $derived.by(() => {
        if (!flattenedTransactions) return [];
        
        return flattenedTransactions.filter((transaction) => {
            if (filters.date !== '') {
                if (filters.date === DateFilterPresets.CUSTOM_RANGE) {
                    const txDate: Date = new Date(transaction.date);
                    if (dateRange.start && txDate.getTime() < dateRange.start.getTime()) return false;
                    if (dateRange.end && txDate.getTime() > dateRange.end.getTime()) return false;
                } else if (filters.date.startsWith(DATE_FILTER_PRESET_PREFIX)) {
                    const txDate: Date = new Date(transaction.date);
                    if (dateRange.start && txDate.getTime() < dateRange.start.getTime()) return false;
                    if (dateRange.end && txDate.getTime() > dateRange.end.getTime()) return false;
                } else if (filters.date.startsWith('=')) {
                    const exactDateStr = filters.date.substring(1);
                    const txDateStr = transaction.date.slice(0, 10);
                    if (txDateStr !== exactDateStr) return false;
                }
            }
            
            if (filters.amount !== '') {
                const amount: number = transaction.amount;
                if (filters.amount === AmountFilterType.CUSTOM_RANGE) {
                    if (amountRange.min && amount < parseFloat(amountRange.min)) return false;
                    if (amountRange.max && amount > parseFloat(amountRange.max)) return false;
                } else if (filters.amount.startsWith('=')) {
                    const exactAmount = parseFloat(filters.amount.substring(1));
                    if (amount !== exactAmount) return false;
                } else if (filters.amount.startsWith('gt')) {
                    const compareValue = parseFloat(filters.amount.substring(2));
                    if (amount <= compareValue) return false;
                } else if (filters.amount.startsWith('lt')) {
                    const compareValue = parseFloat(filters.amount.substring(2));
                    if (amount >= compareValue) return false;
                } else if (!transaction.amount.toString().includes(filters.amount)) {
                    return false;
                }
            }
            
            if (filters.name && !transaction.title.toLowerCase().includes(filters.name.toLowerCase())) {
                return false;
            }
            
            if (filters.category && $categories.find(c => c.id === transaction.category_id)?.name !== filters.category) {
                return false;
            }
            
            if (filters.subcategory && $categories.find(c => c.id === transaction.category_id)?.subcategory_name !== filters.subcategory) {
                return false;
            }
            
            if (filters.account) {
                const accountName = getAccountName(transaction.account_id);
                if (accountName !== filters.account) {
                    return false;
                }
            }
            
            if (filters.type !== TransactionDirectionFilter.ALL) {
                if (filters.type === TransactionDirectionFilter.INCOME && !transaction.income) {
                    return false;
                }
                if (filters.type === TransactionDirectionFilter.EXPENSE && transaction.income) {
                    return false;
                }
            }
            
            return true;
        });
    });

    onMount(() => {
        if ($transactions) {
            processedTransactions = $transactions;
        }
        
        isLoaded = true;
    });

    $effect(() => {
        if ($transactions) {
            processedTransactions = $transactions;
        } else {
            processedTransactions = [];
        }
    });
    
    $effect(() => {
        if (typeof window !== 'undefined') {
            window.addEventListener('click', handleClickOutside);
            return () => {
                window.removeEventListener('click', handleClickOutside);
            };
        }
    });

    const getDateRangeFromPreset = (
        preset: DateFilterPresets
    ): { start: Date | null; end: Date | null } => {
        const today: Date = new Date();
        const startOfDay: Date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay: Date = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

        switch (preset) {
            case DateFilterPresets.TODAY:
                return { start: startOfDay, end: endOfDay };
            case DateFilterPresets.YESTERDAY: {
                const yesterday: Date = new Date(startOfDay);
                yesterday.setDate(yesterday.getDate() - 1);
                const yesterdayEnd: Date = new Date(yesterday);
                yesterdayEnd.setHours(23, 59, 59);
                return { start: yesterday, end: yesterdayEnd };
            }
            case DateFilterPresets.THIS_WEEK: {
                const startOfWeek: Date = new Date(startOfDay);
                startOfWeek.setDate(startOfDay.getDate() - startOfDay.getDay());
                return { start: startOfWeek, end: endOfDay };
            }
            case DateFilterPresets.LAST_WEEK: {
                const lastWeekStart: Date = new Date(startOfDay);
                lastWeekStart.setDate(startOfDay.getDate() - startOfDay.getDay() - 7);
                const lastWeekEnd: Date = new Date(lastWeekStart);
                lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
                lastWeekEnd.setHours(23, 59, 59);
                return { start: lastWeekStart, end: lastWeekEnd };
            }
            case DateFilterPresets.THIS_MONTH: {
                const startOfMonth: Date = new Date(today.getFullYear(), today.getMonth(), 1);
                return { start: startOfMonth, end: endOfDay };
            }
            case DateFilterPresets.LAST_MONTH: {
                const lastMonthStart: Date = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                const lastMonthEnd: Date = new Date(today.getFullYear(), today.getMonth(), 0);
                lastMonthEnd.setHours(23, 59, 59);
                return { start: lastMonthStart, end: lastMonthEnd };
            }
            case DateFilterPresets.THIS_YEAR: {
                const startOfYear: Date = new Date(today.getFullYear(), 0, 1);
                return { start: startOfYear, end: endOfDay };
            }
            case DateFilterPresets.LAST_YEAR: {
                const lastYearStart: Date = new Date(today.getFullYear() - 1, 0, 1);
                const lastYearEnd: Date = new Date(today.getFullYear() - 1, 11, 31);
                lastYearEnd.setHours(23, 59, 59);
                return { start: lastYearStart, end: lastYearEnd };
            }
            default:
                return { start: null, end: null };
        }
    };

    const applyDatePreset = (preset: DateFilterPresets): void => {
        dateFilterPreset = preset;
        dateFilterType = DateFilterType.PRESET;
        const range: { start: Date | null; end: Date | null } = getDateRangeFromPreset(preset);
        dateRange.start = range.start;
        dateRange.end = range.end;

        applyDateFilter();
    };

    const applyDateFilter = (): void => {
        if (dateFilterType === DateFilterType.EXACT && exactDate) {
            filters.date = '=' + new Date(exactDate).toISOString().split('T')[0];
        } else if (dateFilterType === DateFilterType.INTERVAL && (dateRange.start || dateRange.end)) {
            filters.date = DateFilterPresets.CUSTOM_RANGE;
        } else if (dateFilterType === DateFilterType.PRESET && dateFilterPreset !== DateFilterPresets.NONE) {
            filters.date = encodeDatePresetFilter(dateFilterPreset);
        } else {
            filters.date = '';
        }
    };

    const applyAmountFilter = (): void => {
        if (amountFilterType === AmountFilterType.EXACT && exactAmount != null) {
            filters.amount = `=${exactAmount}`;
        } else if (amountFilterType === AmountFilterType.INTERVAL && (amountRange.min || amountRange.max)) {
            filters.amount = AmountFilterType.CUSTOM_RANGE;
        } else if (amountFilterType === AmountFilterType.COMPARISON && amountComparison.value) {
            filters.amount = `${amountComparison.operator}${amountComparison.value}`;
        } else {
            filters.amount = '';
        }
    };

    const toggleFilterDropdown = (column: TransactionFilterColumn, event: Event): void => {
        if (event) {
            event.stopPropagation();
        }
        
        if (openFilterDropdown === column) {
            openFilterDropdown = null;
        } else {
            openFilterDropdown = column;
        }
    };

    const clearFilter = (filterName: keyof TransactionTableFilters, event: Event): void => {
        event.stopPropagation();
        if (filterName === 'type') {
            filters.type = TransactionDirectionFilter.ALL;
        } else {
            (filters as unknown as Record<string, string>)[filterName] = '';
        }
    };

    const clearAllFilters = (event: Event): void => {
        event.stopPropagation();
        filters.date = '';
        filters.name = '';
        filters.category = '';
        filters.subcategory = '';
        filters.account = '';
        filters.amount = '';
        filters.type = TransactionDirectionFilter.ALL;
        openFilterDropdown = null;
    };

    const handleClickOutside = (event: Event): void => {
        if (openFilterDropdown && !(event.target as HTMLElement).closest('.filter-dropdown') && !(event.target as HTMLElement).closest('.filter-button')) {
            openFilterDropdown = null;
        }
    };

    const getAccountName = (accountId: string): string => {
        const account = $accounts.find((a) => a.id === accountId);
        return account?.name ?? 'Unknown Account';
    };

    const getAccountColor = (accountId: string): string | null => {
        return $accounts.find((a) => a.id === accountId)?.hex_color ?? null;
    };

    // ── Pagination ────────────────────────────
    const PAGE_SIZE = 25;
    let currentPage: number = $state(1);

    const totalPages = $derived(Math.max(1, Math.ceil(filteredFlattenedTransactions.length / PAGE_SIZE)));

    const paginatedTransactions = $derived(
        filteredFlattenedTransactions.slice(
            (currentPage - 1) * PAGE_SIZE,
            currentPage * PAGE_SIZE
        )
    );

    // Reset to page 1 whenever the filtered set changes
    $effect(() => {
        filteredFlattenedTransactions;
        currentPage = 1;
    });

    const goToPage = (page: number): void => {
        currentPage = Math.min(Math.max(1, page), totalPages);
    };

    // ── Search summary ─────────────────────────
    const convertToDisplayCurrency = (amount: number, fromCurrency: string, toCurrency: string): number => {
        if (fromCurrency === toCurrency) return amount;
        if (toCurrency === Currency.EUR) return amount / ($exchangeRates[fromCurrency] ?? 1);
        if (fromCurrency === Currency.EUR) return amount * ($exchangeRates[toCurrency] ?? 1);
        return (amount / ($exchangeRates[fromCurrency] ?? 1)) * ($exchangeRates[toCurrency] ?? 1);
    };

    let searchSummary = $derived.by(() => {
        if (!searchStore.query) return null;

        // When a single account is active use its currency; otherwise use baseCurrency
        const displayCurrency = ($activeAccount?.currency ?? $baseCurrency) as Currency;
        const symbol = currencySymbolsMap[displayCurrency];

        let expenses = 0;
        let income = 0;

        for (const t of filteredFlattenedTransactions) {
            const fromCurrency = ($accounts.find(a => a.id === t.account_id)?.currency ?? Currency.EUR) as string;
            const converted = convertToDisplayCurrency(t.amount, fromCurrency, displayCurrency);
            if (t.income) {
                income += converted;
            } else {
                expenses += converted;
            }
        }

        return {
            count: filteredFlattenedTransactions.length,
            expenses,
            income,
            symbol,
            displayCurrency,
        };
    });

    let isFilterSheetOpen: boolean = $state(false);

    let isDeleteConfirmationModalOpen: boolean = $state(false);
    let deleteConfirmationModalTransaction: Transaction | null = $state(null);

    const toggleDeleteConfirmationModal = (transaction?: Transaction | null): void => {
        if (transaction) {
            deleteConfirmationModalTransaction = transaction;
            isDeleteConfirmationModalOpen = true;
        } else {
            isDeleteConfirmationModalOpen = false;
            deleteConfirmationModalTransaction = null;
        }
    };

    type EditedTransaction = Omit<Transaction, 'amount'> & { amount: number | string; originalAccountId?: string };
    let isEditModalOpen: boolean = $state(false);
    let editedTransaction: EditedTransaction = $state({} as EditedTransaction);
    let editCategoryName: string = $state('');
    let editSubcategoryName: string = $state('');
    let originalAccountId: string | undefined = $state(undefined);
    let showAccountChangeWarning: boolean = $state(false);

    const openEditModal = (transaction: Transaction): void => {
        editedTransaction = JSON.parse(JSON.stringify(transaction)) as EditedTransaction;
        originalAccountId = transaction.account_id;
        const cat = $categories.find(c => c.id === transaction.category_id);
        editCategoryName = cat?.name ?? '';
        editSubcategoryName = cat?.subcategory_name ?? '';
        showAccountChangeWarning = false;
        isEditModalOpen = true;
    };

    const handleEditSubmit = (e: Event): void => {
        e.preventDefault();
        const cat = $categories.find(c =>
            c.name === editCategoryName &&
            (editSubcategoryName ? c.subcategory_name === editSubcategoryName : true)
        );
        const submitData = {
            ...editedTransaction,
            amount: Number(editedTransaction.amount),
            category_id: cat?.id ?? editedTransaction.category_id,
        };
        if (originalAccountId !== submitData.account_id) submitData.originalAccountId = originalAccountId;
        updateTransaction(submitData);
        isEditModalOpen = false;
    };

    const formatAmountInput = (e: Event): void => {
        let value = (e.target as HTMLInputElement).value.replace(/[^\d.,]/g, '').replace(',', '.');
        const parts = value.split('.');
        if (parts.length > 2) value = parts[0] + '.' + parts.slice(1).join('');
        if (parts[1]?.length > 2) value = parts[0] + '.' + parts[1].slice(0, 2);
        editedTransaction.amount = value;
    };

    const formatDateForInput = (date: string | null): string => {
        if (!date) return '';
        return new Date(date).toISOString().split('T')[0];
    };
</script>

<div class="flex flex-col md:h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <List class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class="{widgetTitleStyle}">{activeFilters.length > 0 ? 'Filtered' : $activeAccount ? $activeAccount.name : 'All'} transactions {isLoaded ? `(${filteredFlattenedTransactions.length})` : ''}</p>
        </div>

        <div class="flex items-center gap-2">
            <!-- Mobile filter button -->
            <button
                onclick={() => isFilterSheetOpen = true}
                class="md:hidden btn-icon relative"
                aria-label="Open filters"
            >
                <SlidersHorizontal class="size-4" aria-hidden="true" />
                {#if activeFilters.length > 0}
                    <span
                        class="absolute -top-0.5 -right-0.5 size-4 rounded-full text-[0.6rem] font-bold flex items-center justify-center"
                        style="background-color: oklch(var(--brand)); color: white;"
                    >{activeFilters.length}</span>
                {/if}
            </button>
            <div class="hidden md:block">
                <Searchbar />
            </div>
        </div>
    </div>

    <div class="flex flex-col w-full md:flex-1 md:min-h-0 md:overflow-y-auto md:scroll-hidden">
        {#if isLoaded}
            <!-- ── Mobile card list ─────────────────────────────────── -->
            <ul class="md:hidden flex flex-col gap-1 px-3 py-3 list-none" aria-label="Transactions">
                {#if paginatedTransactions.length === 0}
                    <li class="py-8 text-center text-sm" style="color: oklch(var(--muted-foreground));">No transactions found</li>
                {:else}
                    {#each paginatedTransactions as transaction (transaction.id)}
                        {@const accountCurrency = $accounts.find(a => a.id === transaction.account_id)?.currency || Currency.EUR}
                        {@const category = $categories.find(c => c.id === transaction.category_id)}
                        <li
                            in:fly={{ y: 20, duration: 200 }}
                            class="flex items-center gap-3 px-3 py-3 rounded-lg"
                            style="background-color: oklch(var(--card)); border: 1px solid oklch(var(--border));"
                        >
                            <span
                                class="size-2.5 rounded-full flex-shrink-0"
                                style="background-color: {category?.hex_color?.replace('0xff', '#') ?? '#888'};"
                                aria-hidden="true"
                            ></span>
                            <div class="flex flex-col flex-1 min-w-0">
                                <span class="text-sm font-medium truncate" style="color: oklch(var(--foreground));">{transaction.title}</span>
                                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                                    {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{#if category?.name} · {category.name}{/if}
                                </span>
                            </div>
                            <span
                                class="text-sm font-semibold tabular-nums flex-shrink-0"
                                style="color: {transaction.income ? 'oklch(var(--success))' : 'oklch(var(--danger))'};"
                            >
                                <span class="sr-only">{transaction.income ? 'Income' : 'Expense'}:</span>
                                {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[accountCurrency as Currency])}
                            </span>
                            <div class="flex items-center gap-0.5 flex-shrink-0">
                                <button onclick={() => copyTarget.set(transaction)} class="btn-icon size-7 p-0" aria-label="Copy {transaction.title}">
                                    <Copy class="size-3.5" aria-hidden="true" />
                                </button>
                                <button onclick={() => openEditModal(transaction)} class="btn-icon size-7 p-0" aria-label="Edit {transaction.title}">
                                    <SquarePen class="size-3.5" aria-hidden="true" />
                                </button>
                                <button onclick={() => toggleDeleteConfirmationModal(transaction)} class="btn-icon size-7 p-0" style="color: oklch(var(--danger));" aria-label="Delete {transaction.title}">
                                    <Trash2 class="size-3.5" aria-hidden="true" />
                                </button>
                            </div>
                        </li>
                    {/each}
                {/if}
            </ul>

            <!-- ── Desktop table ────────────────────────────────────── -->
            <div class="hidden md:block w-full overflow-x-auto relative px-4 py-4">
                {#if activeFilters.length > 0}
                    <div class="mb-3 flex flex-wrap gap-2 items-center">
                        <span class="text-xs text-zinc-500 font-medium">Active filters:</span>
                        {#each activeFilters as filter}
                            <div class="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs">
                                <span class="capitalize">{filter}</span>
                                <button 
                                    onclick={(e) => clearFilter(filter, e)}
                                    class="hover:text-indigo-900 dark:hover:text-indigo-100 transition-colors"
                                    aria-label={`Clear ${filter} filter`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                                </button>
                            </div>
                        {/each}
                        <button 
                            onclick={(e) => clearAllFilters(e)}
                            class="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors underline underline-offset-2"
                        >
                            Clear all
                        </button>
                    </div>
                {/if}
                
                <div aria-live="polite" aria-atomic="false" class="sr-only" aria-label="Transaction list status">
                    {filteredFlattenedTransactions.length} transaction{filteredFlattenedTransactions.length === 1 ? '' : 's'} shown
                </div>
                <table class="w-full border-collapse" aria-label="Transactions">
                    <caption class="sr-only">
                        Transaction history — {filteredFlattenedTransactions.length} result{filteredFlattenedTransactions.length === 1 ? '' : 's'}
                    </caption>
                    <thead>
                        <tr class="border-b border-zinc-200 dark:border-zinc-800">
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center gap-1 relative">
                                    <span>Date</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('date', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.date ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by date"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'date'}
                                        <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">
                                            <div class="p-3">
                                                <div class="flex flex-col gap-3">
                                                    <div class="flex gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                dateFilterType = DateFilterType.EXACT;
                                                            }}
                                                            class="px-2 py-1 text-xs rounded-md {dateFilterType === DateFilterType.EXACT ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'}"
                                                        >
                                                            Exact Date
                                                        </button>
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                dateFilterType = DateFilterType.INTERVAL;
                                                            }}
                                                            class="px-2 py-1 text-xs rounded-md {dateFilterType === DateFilterType.INTERVAL ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'}"
                                                        >
                                                            Date Range
                                                        </button>
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                dateFilterType = DateFilterType.PRESET;
                                                            }}
                                                            class="px-2 py-1 text-xs rounded-md {dateFilterType === DateFilterType.PRESET ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300'}"
                                                        >
                                                            Presets
                                                        </button>
                                                    </div>
                                                    
                                                    {#if dateFilterType === DateFilterType.EXACT}
                                                        <div class="flex flex-col gap-2">
                                                            <label for="filter-exact-date" class="text-xs text-zinc-500">Exact date</label>
                                                            <input
                                                                id="filter-exact-date"
                                                                type="date"
                                                                bind:value={exactDate}
                                                                class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            />
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.INTERVAL}
                                                        <div class="flex flex-col gap-2">
                                                            <span class="text-xs text-zinc-500">Date range</span>
                                                            <div class="flex gap-2 items-center">
                                                                <input
                                                                    type="date"
                                                                    bind:value={dateRange.start}
                                                                    aria-label="Start date"
                                                                    class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                                />
                                                                <span class="text-zinc-500">to</span>
                                                                <input
                                                                    type="date"
                                                                    bind:value={dateRange.end}
                                                                    aria-label="End date"
                                                                    class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                                />
                                                            </div>
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.PRESET}
                                                        <div class="flex flex-col gap-2">
                                                            <span class="text-xs text-zinc-500">Preset periods</span>
                                                            <div class="grid grid-cols-2 gap-2">
                                                                {#each TRANSACTION_DATE_PRESET_OPTIONS as preset}
                                                                    <button 
                                                                        onclick={(e) => {
                                                                            e.stopPropagation();
                                                                            applyDatePreset(preset);
                                                                        }}
                                                                        class="px-2 py-1.5 text-sm rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors {dateFilterPreset === preset ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                                    >
                                                                        {DATE_FILTER_PRESET_LABEL[preset] ?? preset}
                                                                    </button>
                                                                {/each}
                                                            </div>
                                                        </div>
                                                    {/if}
                                                    
                                                    <div class="flex justify-end gap-2 mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                filters.date = '';
                                                                dateFilterType = DateFilterType.CONTAINS;
                                                                exactDate = null;
                                                                dateRange = { start: null, end: null };
                                                                dateFilterPreset = DateFilterPresets.NONE;
                                                                openFilterDropdown = null;
                                                            }}
                                                            class="px-3 py-1.5 text-sm rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-700 dark:text-zinc-300"
                                                        >
                                                            Clear
                                                        </button>
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                applyDateFilter();
                                                                openFilterDropdown = null;
                                                            }}
                                                            class="px-3 py-1.5 text-sm rounded bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
                                                        >
                                                            Apply
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center gap-1 relative">
                                    <span>Name</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('name', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.name ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by name"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'name'}
                                    <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">                                                <div class="p-2">
                                                <input 
                                                    type="text" 
                                                    bind:value={filters.name} 
                                                    placeholder="Filter names..." 
                                                    class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                />
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center gap-1 relative">
                                    <span>Category</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('category', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.category ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by category"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'category'}
                                        <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">
                                            <div class="p-2 flex flex-col gap-1">
                                                <button 
                                                    onclick={(e) => {
                                                        e.stopPropagation();
                                                        filters.category = '';
                                                    }}
                                                    class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.category === '' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                >
                                                    All categories
                                                </button>
                                                {#each Array.from(new Set($categories.map(c => c.name))) as category}
                                                    <button 
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            filters.category = category;
                                                        }}
                                                        class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.category === category ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                    >
                                                        {category}
                                                    </button>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center gap-1 relative">
                                    <span>Subcategory</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('subcategory', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.subcategory ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by subcategory"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'subcategory'}
                                        <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">
                                            <div class="p-2 flex flex-col gap-1">
                                                <button 
                                                    onclick={(e) => {
                                                        e.stopPropagation();
                                                        filters.subcategory = '';
                                                    }}
                                                    class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.subcategory === '' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                >
                                                    All subcategories
                                                </button>
                                                {#each Array.from(new Set($categories.filter(c => c.name === filters.category).map(c => c.subcategory_name))) as subcategory}
                                                    <button 
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            filters.subcategory = subcategory;
                                                        }}
                                                        class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.subcategory === subcategory ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                    >
                                                        {subcategory}
                                                    </button>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            {#if !$activeAccount}
                                <th scope="col" class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                    <div class="flex items-center gap-1 relative">
                                        <span>Account</span>
                                        <button 
                                            onclick={(e) => toggleFilterDropdown('account', e)}
                                            class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.account ? 'text-indigo-500' : 'text-zinc-400'}"
                                            aria-label="Filter by account"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                        </button>
                                        
                                        {#if openFilterDropdown === 'account'}
                                        <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">                                                <div class="p-2 flex flex-col gap-1">
                                                    <button 
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            filters.account = '';
                                                        }}
                                                        class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.account === '' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                    >
                                                        All accounts
                                                    </button>
                                                    {#each uniqueAccounts as account}
                                                        <button 
                                                            onclick={(e) => {
                                                                e.stopPropagation();
                                                                filters.account = account;
                                                            }}
                                                            class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.account === account ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                        >
                                                            {account}
                                                        </button>
                                                    {/each}
                                                </div>
                                            </div>
                                        {/if}
                                    </div>
                                </th>
                            {/if}
                            <th scope="col" class="px-4 py-2 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center justify-end gap-1 relative">
                                    <span>Amount</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('amount', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.amount ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by amount"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'amount'}
                                        <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">                                                <div class="p-2">
                                                <div class="flex flex-col gap-2">
                                                    <label for="filter-amount-type" class="text-xs text-zinc-500">Amount filter type</label>
                                                    <select
                                                        id="filter-amount-type"
                                                        bind:value={amountFilterType}
                                                        class="px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                    >
                                                        <option value="contains">Contains</option>
                                                        <option value="exact">Exact</option>
                                                        <option value="interval">Range</option>
                                                        <option value="comparison">Comparison</option>
                                                    </select>
                                                </div>
                                                
                                                {#if amountFilterType === AmountFilterType.EXACT}
                                                    <div class="flex flex-col gap-2">
                                                        <label for="filter-exact-amount" class="text-xs text-zinc-500">Exact amount</label>
                                                        <input
                                                            id="filter-exact-amount"
                                                            type="number"
                                                            bind:value={exactAmount}
                                                            placeholder="Enter exact amount"
                                                            step="0.01"
                                                            class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                        />
                                                    </div>
                                                {:else if amountFilterType === AmountFilterType.INTERVAL}
                                                    <div class="flex flex-col gap-2">
                                                        <span class="text-xs text-zinc-500">Amount range</span>
                                                        <div class="flex gap-2 items-center">
                                                            <input 
                                                                type="number" 
                                                                bind:value={amountRange.min} 
                                                                placeholder="Min"
                                                                step="0.01"
                                                                class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            />
                                                            <span class="text-zinc-500">to</span>
                                                            <input 
                                                                type="number" 
                                                                bind:value={amountRange.max} 
                                                                placeholder="Max"
                                                                step="0.01"
                                                                class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            />
                                                        </div>
                                                    </div>
                                                {:else if amountFilterType === AmountFilterType.COMPARISON}
                                                    <div class="flex flex-col gap-2">
                                                        <span class="text-xs text-zinc-500" id="compare-amount-label">Compare amount</span>
                                                        <div class="flex gap-2 items-center" role="group" aria-labelledby="compare-amount-label">
                                                            <select
                                                                bind:value={amountComparison.operator}
                                                                aria-label="Comparison operator"
                                                                class="px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            >
                                                                <option value="gt">Greater than</option>
                                                                <option value="lt">Less than</option>
                                                                <option value="eq">Equal to</option>
                                                            </select>
                                                            <input
                                                                type="number"
                                                                bind:value={amountComparison.value}
                                                                placeholder="Value"
                                                                step="0.01"
                                                                aria-label="Comparison value"
                                                                class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            />
                                                        </div>
                                                    </div>
                                                {/if}
                                                
                                                <div class="flex justify-end gap-2 mt-2 pt-2 border-t border-zinc-200 dark:border-zinc-800">
                                                    <button 
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            filters.amount = '';
                                                            amountFilterType = AmountFilterType.CONTAINS;
                                                            exactAmount = null;
                                                            amountRange = { min: '', max: '' };
                                                            amountComparison = {
                                                                operator: AmountComparisonOperator.GREATER_THAN,
                                                                value: 0,
                                                            };
                                                            openFilterDropdown = null;
                                                        }}
                                                        class="px-3 py-1.5 text-sm rounded border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-700 dark:text-zinc-300"
                                                    >
                                                        Clear
                                                    </button>
                                                    <button 
                                                        onclick={(e) => {
                                                            e.stopPropagation();
                                                            applyAmountFilter();
                                                            openFilterDropdown = null;
                                                        }}
                                                        class="px-3 py-1.5 text-sm rounded bg-indigo-500 hover:bg-indigo-600 text-white transition-colors"
                                                    >
                                                        Apply
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-center text-xs font-medium text-zinc-500 uppercase tracking-wider">
                                <div class="flex items-center justify-center gap-1 relative">
                                    <span>Type</span>
                                    <button 
                                        onclick={(e) => toggleFilterDropdown('type', e)}
                                        class="filter-button p-0.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.type ? 'text-indigo-500' : 'text-zinc-400'}"
                                        aria-label="Filter by type"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>
                                    
                                    {#if openFilterDropdown === 'type'}
                                    <div class="filter-dropdown fixed mt-1 w-72 bg-white dark:bg-zinc-900 shadow-lg rounded-md border border-zinc-200 dark:border-zinc-700 z-50">                                                <div class="p-2 flex flex-col gap-1">
                                                <button 
                                                    onclick={(e) => {
                                                        e.stopPropagation();
                                                        filters.type = TransactionDirectionFilter.ALL;
                                                    }}
                                                    class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.type === TransactionDirectionFilter.ALL ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                >
                                                    All types
                                                </button>
                                                <button 
                                                    onclick={(e) => {
                                                        e.stopPropagation();
                                                        filters.type = TransactionDirectionFilter.INCOME;
                                                    }}
                                                    class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.type === TransactionDirectionFilter.INCOME ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                >
                                                    <div class="flex items-center gap-2">
                                                        <Triangle class="size-3 text-transparent fill-green-500" />
                                                        <span>Income</span>
                                                    </div>
                                                </button>
                                                <button 
                                                    onclick={(e) => {
                                                        e.stopPropagation();
                                                        filters.type = TransactionDirectionFilter.EXPENSE;
                                                    }}
                                                    class="w-full px-2 py-1.5 text-left text-sm rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors {filters.type === TransactionDirectionFilter.EXPENSE ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' : 'text-zinc-700 dark:text-zinc-300'}"
                                                >
                                                    <div class="flex items-center gap-2">
                                                        <Triangle class="size-3 rotate-180 text-transparent fill-red-500" />
                                                        <span>Expense</span>
                                                    </div>
                                                </button>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each paginatedTransactions as transaction, index}
                            {@const accountCurrency = $accounts.find(a => a.id === transaction.account_id)?.currency || Currency.EUR}
                            <tr 
                                in:fly={{ y: 100, duration: 500, delay: index * 30 }}
                                class="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                            >
                                <td class="px-4 py-3 text-sm text-zinc-500">{new Date(transaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                <td class="px-4 py-3">
                                    <div class="flex items-center">
                                        <div class="size-2 rounded-full mr-2" style="background-color: {$categories.find(c => c.id === transaction.category_id)?.hex_color.replaceAll('0xff', '#')};"></div>
                                        <span class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{transaction.title}</span>
                                    </div>
                                </td>
                                <td class="px-4 py-3 text-sm text-zinc-700 dark:text-zinc-300">{$categories.find(c => c.id === transaction.category_id)?.name}</td>
                                <td class="px-4 py-3 text-sm text-zinc-500">{$categories.find(c => c.id === transaction.category_id)?.subcategory_name || '-'}</td>
                                {#if !$activeAccount}
                                    <td class="px-4 py-3 text-sm font-medium" style="color: {getAccountColor(transaction.account_id) ?? 'oklch(var(--muted-foreground))'};">{getAccountName(transaction.account_id)}</td>
                                {/if}
                                <td class="px-4 py-3 text-sm text-right {transaction.income ? 'text-green-500' : 'text-red-500'}">
                                    {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[accountCurrency as Currency])}
                                </td>
                                <td class="px-4 py-3 text-center">
                                    {#if transaction.income}
                                        <Triangle class="size-3 mx-auto text-transparent fill-green-500" aria-hidden="true" />
                                        <span class="sr-only">Income</span>
                                    {:else}
                                        <Triangle class="size-3 mx-auto rotate-180 text-transparent fill-red-500" aria-hidden="true" />
                                        <span class="sr-only">Expense</span>
                                    {/if}
                                </td>
                                <td class="px-4 py-3 text-right">
                                    <div class="flex items-center justify-end">
                                        <button
                                            onclick={() => copyTarget.set(transaction)}
                                            class="btn-icon size-8 p-0"
                                            aria-label="Copy {transaction.title}"
                                        >
                                            <Copy class="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            onclick={() => openEditModal(transaction)}
                                            class="btn-icon size-8 p-0"
                                            aria-label="Edit {transaction.title}"
                                        >
                                            <SquarePen class="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            onclick={() => toggleDeleteConfirmationModal(transaction)}
                                            class="btn-icon size-8 p-0 hover:text-[oklch(var(--danger))]"
                                            aria-label="Delete {transaction.title}"
                                        >
                                            <Trash2 class="size-4" aria-hidden="true" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
                
                {#if filteredFlattenedTransactions.length === 0 && flattenedTransactions.length > 0}
                    <div class="py-8 text-center text-zinc-500">
                        <p>No transactions match your filters</p>
                        <button
                            onclick={(e) => clearAllFilters(e)}
                            class="mt-2 text-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-sm font-medium"
                        >
                            Clear all filters
                        </button>
                    </div>
                {/if}
            </div>
        {/if}
    </div>

    {#if searchSummary}
        <div class="border-t flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-2.5" style="border-color: oklch(var(--border)); background-color: oklch(var(--surface-hover) / 0.6);">
            <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                <span class="font-semibold" style="color: oklch(var(--foreground));">{searchSummary.count}</span>
                {searchSummary.count !== 1 ? 'results' : 'result'}
            </span>
            {#if searchSummary.expenses > 0}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    Spent: <span class="font-semibold" style="color: oklch(var(--danger));">-{@html formatAmount(searchSummary.expenses, searchSummary.symbol)}</span>
                </span>
            {/if}
            {#if searchSummary.income > 0}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    Received: <span class="font-semibold" style="color: oklch(var(--success));">+{@html formatAmount(searchSummary.income, searchSummary.symbol)}</span>
                </span>
            {/if}
            {#if searchSummary.expenses > 0 && searchSummary.income > 0}
                {@const net = searchSummary.income - searchSummary.expenses}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    Net: <span class="font-semibold" style="color: {net >= 0 ? 'oklch(var(--success))' : 'oklch(var(--danger))'}">{net >= 0 ? '+' : '-'}{@html formatAmount(Math.abs(net), searchSummary.symbol)}</span>
                </span>
            {/if}
        </div>
    {/if}

    {#if isLoaded && filteredFlattenedTransactions.length > 0}
        <div class="border-t px-4" style="border-color: oklch(var(--border));">
            <Pagination
                {currentPage}
                {totalPages}
                totalItems={filteredFlattenedTransactions.length}
                pageSize={PAGE_SIZE}
                onPageChange={goToPage}
            />
        </div>
    {/if}
</div>

<!-- Mobile filter bottom sheet -->
{#if isFilterSheetOpen}
    <div
        class="md:hidden fixed inset-0 flex flex-col justify-end"
        style="z-index: var(--z-modal); background-color: oklch(var(--foreground) / 0.3);"
        onclick={(e) => { if (e.target === e.currentTarget) isFilterSheetOpen = false; }}
        onkeydown={(e) => { if (e.key === 'Escape') isFilterSheetOpen = false; }}
        role="dialog"
        aria-modal="true"
        aria-label="Filter transactions"
        tabindex="-1"
    >
        <div
            class="card rounded-b-none"
            style="border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding-bottom: env(safe-area-inset-bottom);"
        >
            <div class="card-header">
                <p class="section-title">Filters</p>
                <button onclick={() => isFilterSheetOpen = false} class="btn-icon" aria-label="Close filters">
                    <X class="size-4" aria-hidden="true" />
                </button>
            </div>
            <div class="card-body flex flex-col gap-5">
                <div class="form-group">
                    <span class="label-base" id="mobile-filter-type-label">Type</span>
                    <div class="flex gap-2" role="group" aria-labelledby="mobile-filter-type-label">
                        {#each [
                            { value: TransactionDirectionFilter.ALL, label: 'All' },
                            { value: TransactionDirectionFilter.INCOME, label: 'Income' },
                            { value: TransactionDirectionFilter.EXPENSE, label: 'Expense' }
                        ] as opt}
                            <button
                                onclick={() => filters.type = opt.value}
                                class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors duration-[--duration-fast]"
                                style="background-color: {filters.type === opt.value ? 'oklch(var(--brand))' : 'oklch(var(--surface-hover))'}; color: {filters.type === opt.value ? 'white' : 'oklch(var(--foreground))'};"
                            >
                                {opt.label}
                            </button>
                        {/each}
                    </div>
                </div>

                <div class="form-group">
                    <span class="label-base" id="mobile-filter-date-label">Date period</span>
                    <div class="grid grid-cols-2 gap-2" role="group" aria-labelledby="mobile-filter-date-label">
                        <button
                            onclick={() => { dateFilterPreset = DateFilterPresets.NONE; filters.date = ''; }}
                            class="py-2 text-sm rounded-lg transition-colors duration-[--duration-fast]"
                            style="background-color: {filters.date === '' ? 'oklch(var(--brand) / 0.1)' : 'oklch(var(--surface-hover))'}; color: {filters.date === '' ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'}; border: 1px solid {filters.date === '' ? 'oklch(var(--brand) / 0.3)' : 'oklch(var(--border))'};"
                        >
                            All time
                        </button>
                        {#each TRANSACTION_DATE_PRESET_OPTIONS as preset}
                            <button
                                onclick={() => applyDatePreset(preset)}
                                class="py-2 text-sm rounded-lg transition-colors duration-[--duration-fast]"
                                style="background-color: {dateFilterPreset === preset ? 'oklch(var(--brand) / 0.1)' : 'oklch(var(--surface-hover))'}; color: {dateFilterPreset === preset ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'}; border: 1px solid {dateFilterPreset === preset ? 'oklch(var(--brand) / 0.3)' : 'oklch(var(--border))'};"
                            >
                                {DATE_FILTER_PRESET_LABEL[preset] ?? preset}
                            </button>
                        {/each}
                    </div>
                </div>

                <div class="form-group">
                    <label for="mobile-filter-category" class="label-base">Category</label>
                    <select id="mobile-filter-category" bind:value={filters.category} class="input-base cursor-pointer">
                        <option value="">All categories</option>
                        {#each $categories as cat (cat.id)}
                            <option value={cat.name}>{cat.name}</option>
                        {/each}
                    </select>
                </div>

                <div class="flex gap-3 pt-2">
                    <button
                        onclick={(e) => { clearAllFilters(e); isFilterSheetOpen = false; }}
                        class="btn-secondary flex-1 justify-center"
                    >
                        Clear all
                    </button>
                    <button
                        onclick={() => isFilterSheetOpen = false}
                        class="btn-brand flex-1 justify-center"
                    >
                        Apply
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}

<!-- Edit modal -->
<Modal isOpen={isEditModalOpen} onClose={() => isEditModalOpen = false} title="Edit transaction">
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">Edit Transaction</p>
            </div>
            <button onclick={() => isEditModalOpen = false} class="btn-icon" aria-label="Close modal">
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <form class="card-body flex flex-col gap-5" onsubmit={handleEditSubmit}>
            <div class="form-group">
                <label for="big-edit-title" class="label-base">Title</label>
                <input type="text" id="big-edit-title" bind:value={editedTransaction.title} required class="input-base" />
            </div>

            <div class="flex gap-4">
                <div class="form-group">
                    <span id="big-edit-type-label" class="label-base">Type</span>
                    <div class="flex gap-1 p-1 rounded-lg" role="group" aria-labelledby="big-edit-type-label" style="background-color: oklch(var(--surface-hover));">
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = false}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{!editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            Expense <Triangle class="size-3 rotate-180 text-transparent fill-danger" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = true}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            Income <Triangle class="size-3 text-transparent fill-success" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div class="form-group flex-1">
                    <label for="big-edit-amount" class="label-base">Amount</label>
                    <div class="flex items-center gap-2">
                        <input
                            type="text"
                            inputmode="decimal"
                            id="big-edit-amount"
                            value={editedTransaction.amount}
                            oninput={formatAmountInput}
                            required
                            class="input-base text-right"
                        />
                        <span class="text-sm font-medium" style="color: oklch(var(--muted-foreground));">
                            {currencySymbolsMap[$accounts.find(a => a.id === editedTransaction.account_id)?.currency as Currency]}
                        </span>
                    </div>
                </div>
            </div>

            <div class="form-group">
                <label for="big-edit-date" class="label-base">Date</label>
                <input
                    type="date"
                    id="big-edit-date"
                    value={formatDateForInput(editedTransaction.date)}
                    oninput={(e) => editedTransaction.date = (e.target as HTMLInputElement).value}
                    required
                    class="input-base"
                />
            </div>

            <div class="form-group">
                <label for="big-edit-account" class="label-base flex items-center gap-1.5">
                    <ArrowRightLeft class="size-3.5" aria-hidden="true" /> Account
                </label>
                <select
                    id="big-edit-account"
                    bind:value={editedTransaction.account_id}
                    onchange={() => showAccountChangeWarning = originalAccountId !== editedTransaction.account_id}
                    class="input-base cursor-pointer"
                >
                    {#each $accounts as account}
                        <option value={account.id}>{account.name} ({currencySymbolsMap[account.currency as Currency]})</option>
                    {/each}
                </select>
                {#if showAccountChangeWarning}
                    <div class="warning-box mt-1">Moving this transaction will update the balance of both accounts.</div>
                {/if}
            </div>

            <div class="flex gap-4">
                <div class="form-group flex-1">
                    <label for="big-edit-category" class="label-base">Category</label>
                    <select id="big-edit-category" bind:value={editCategoryName} class="input-base cursor-pointer">
                        {#each $categories as cat}
                            <option value={cat.name}>{cat.name ?? ''}</option>
                        {/each}
                    </select>
                </div>

                {#if editCategoryName}
                    <div class="form-group flex-1">
                        <label for="big-edit-subcategory" class="label-base">Subcategory</label>
                        <select id="big-edit-subcategory" bind:value={editSubcategoryName} class="input-base cursor-pointer">
                            {#each $categories.filter(c => c.name === editCategoryName && c.subcategory_name) as cat}
                                <option value={cat.subcategory_name}>{cat.subcategory_name ?? ''}</option>
                            {/each}
                        </select>
                    </div>
                {/if}
            </div>

            <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick={() => isEditModalOpen = false} class="btn-ghost">Cancel</button>
                <button type="submit" class="btn-brand">Save Changes</button>
            </div>
        </form>
    </div>
</Modal>

<Modal isOpen={isDeleteConfirmationModalOpen} onClose={toggleDeleteConfirmationModal} title="Delete transaction">
	<div class="flex flex-col p-6">
		<div class="flex flex-col gap-4">
			<p class="text-lg font-medium">Delete Transaction</p>
			<p class="text-zinc-500">Are you sure you want to delete this transaction? This action cannot be undone.</p>
		</div>

		<div class="flex flex-row justify-end gap-2">
			<button
				onclick={() => toggleDeleteConfirmationModal()}
				class="px-4 py-2 rounded-md text-sm font-medium text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 hover:text-zinc-900 transition-colors duration-200"
			>
				Cancel
			</button>
			<button
				onclick={() => {
					if (deleteConfirmationModalTransaction) {
						void deleteTransaction(deleteConfirmationModalTransaction);
					}
				}}
				class="px-4 py-2 rounded-md text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-colors duration-200"
			>
				Delete
			</button>
		</div>
	</div>
</Modal>

<style>
    .filter-dropdown {
        position: fixed;
    }
    
    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
    
    .scroll-hidden {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }
</style>