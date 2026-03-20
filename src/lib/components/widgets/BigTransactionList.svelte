<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { deleteTransaction } from '$lib/utils/transactions.svelte';
    import { transactions } from '$lib/stores/transactions';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { categories } from '$lib/stores/categories';
    import { List, Triangle, Trash2 } from 'lucide-svelte';
    import { currencySymbolsMap } from '$lib/stores/currency';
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
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-3 border-b">
        <div class="flex flex-row items-center gap-2 ps-2">
            <List class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">{activeFilters.length > 0 ? 'Filtered' : $activeAccount ? $activeAccount.name : 'All'} transactions {isLoaded ? `(${filteredFlattenedTransactions.length})` : ''}</p>
        </div>

        <Searchbar />
    </div>

    <div class="flex flex-col gap-8 w-full flex-1 min-h-0 p-4 overflow-scroll scroll-hidden">
        {#if isLoaded}
            <div class="w-full overflow-x-auto relative">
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
                
                <table class="w-full border-collapse">
                    <thead>
                        <tr class="border-b border-zinc-200 dark:border-zinc-800">
                            <th class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                                                            <label class="text-xs text-zinc-500">Exact date</label>
                                                            <input 
                                                                type="date" 
                                                                bind:value={exactDate} 
                                                                class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                            />
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.INTERVAL}
                                                        <div class="flex flex-col gap-2">
                                                            <label class="text-xs text-zinc-500">Date range</label>
                                                            <div class="flex gap-2 items-center">
                                                                <input 
                                                                    type="date" 
                                                                    bind:value={dateRange.start} 
                                                                    class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                                />
                                                                <span class="text-zinc-500">to</span>
                                                                <input 
                                                                    type="date" 
                                                                    bind:value={dateRange.end} 
                                                                    class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                                />
                                                            </div>
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.PRESET}
                                                        <div class="flex flex-col gap-2">
                                                            <label class="text-xs text-zinc-500">Preset periods</label>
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
                            <th class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                            <th class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                            <th class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                                <th class="px-4 py-2 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                            <th class="px-4 py-2 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                                                    <label class="text-xs text-zinc-500">Amount filter type</label>
                                                    <select 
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
                                                        <label class="text-xs text-zinc-500">Exact amount</label>
                                                        <input 
                                                            type="number" 
                                                            bind:value={exactAmount} 
                                                            placeholder="Enter exact amount" 
                                                            step="0.01"
                                                            class="w-full px-2 py-1.5 text-sm rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-zinc-100"
                                                        />
                                                    </div>
                                                {:else if amountFilterType === AmountFilterType.INTERVAL}
                                                    <div class="flex flex-col gap-2">
                                                        <label class="text-xs text-zinc-500">Amount range</label>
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
                                                        <label class="text-xs text-zinc-500">Compare amount</label>
                                                        <div class="flex gap-2 items-center">
                                                            <select 
                                                                bind:value={amountComparison.operator}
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
                            <th class="px-4 py-2 text-center text-xs font-medium text-zinc-500 uppercase tracking-wider">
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
                            <th class="px-4 py-2 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">Actions</th>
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
                                    <td class="px-4 py-3 text-sm text-zinc-700">{getAccountName(transaction.account_id)}</td>
                                {/if}
                                <td class="px-4 py-3 text-sm text-right {transaction.income ? 'text-green-500' : 'text-red-500'}">
                                    {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[accountCurrency as Currency])}
                                </td>
                                <td class="px-4 py-3 text-center">
                                    {#if transaction.income}
                                        <Triangle class="size-3 mx-auto text-transparent fill-green-500" />
                                    {:else}
                                        <Triangle class="size-3 mx-auto rotate-180 text-transparent fill-red-500" />
                                    {/if}
                                </td>
                                <td class="px-4 py-3 text-right">
                                    <button 
                                        onclick={() => toggleDeleteConfirmationModal(transaction)}
                                        class="size-8 inline-flex items-center justify-center rounded-md text-zinc-500 hover:text-red-500 transition-colors"
                                    >
                                        <Trash2 class="size-4"/>
                                    </button>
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

<Modal isOpen={isDeleteConfirmationModalOpen} onClose={toggleDeleteConfirmationModal}>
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