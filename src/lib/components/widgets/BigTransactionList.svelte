<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { deleteTransaction, updateTransaction } from '$lib/utils/transactions.svelte';
    import { copyTarget } from '$lib/stores/copyTransaction.svelte';
    import { transactions } from '$lib/stores/transactions';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { categories } from '$lib/stores/categories';
    import { List, Triangle, Trash2, Copy, SquarePen, X, ArrowRightLeft, SlidersHorizontal, EyeOff } from 'lucide-svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import { normalizeColor } from '$lib/utils/color';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { fly } from 'svelte/transition';
    import { onMount } from 'svelte';
    import { Currency, type Transaction, type TransactionTableFilters, type TransactionFilterColumn } from '$lib/types';
    import type { Category } from '$lib/types';
    import CategorySelect from '$lib/components/CategorySelect.svelte';
    import AccountSelect from '$lib/components/AccountSelect.svelte';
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
    import { t } from '$lib/i18n';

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
    let dropdownAnchor: { top: number; left: number } = $state({ top: 0, left: 0 });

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
            
            if (filters.category) {
                const cat = $categories.find(c => c.id === transaction.category_id);
                const parentCat = cat?.parent_id ? $categories.find(c => c.id === cat.parent_id) : cat;
                if (parentCat?.name !== filters.category) return false;
            }

            if (filters.subcategory) {
                const cat = $categories.find(c => c.id === transaction.category_id);
                if (!cat?.parent_id || cat.name !== filters.subcategory) return false;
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
            const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
            // Anchor dropdown below the button; clamp left so it doesn't overflow the viewport
            const estimatedWidth = column === 'date' ? 288 : column === 'amount' ? 256 : column === 'type' ? 176 : 208;
            const rawLeft = rect.left;
            const clampedLeft = Math.min(rawLeft, window.innerWidth - estimatedWidth - 12);
            dropdownAnchor = { top: rect.bottom + 6, left: Math.max(8, clampedLeft) };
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
    let selectedCategory: Category | null = $state(null);
    let selectedSubcategory: Category | null = $state(null);
    let originalAccountId: string | undefined = $state(undefined);
    let showAccountChangeWarning: boolean = $state(false);

    function restoreCategory(catId: string | null | undefined) {
        const cat = catId ? $categories.find(c => c.id === catId) : null;
        if (cat?.parent_id) {
            selectedCategory = $categories.find(c => c.id === cat.parent_id) || null;
            selectedSubcategory = cat;
        } else if (cat?.subcategory_name) {
            selectedCategory = $categories.find(c => c.name === cat.name && !c.subcategory_name && !c.parent_id) || null;
            selectedSubcategory = cat;
        } else {
            selectedCategory = cat || null;
            selectedSubcategory = null;
        }
    }

    const openEditModal = (transaction: Transaction): void => {
        editedTransaction = JSON.parse(JSON.stringify(transaction)) as EditedTransaction;
        originalAccountId = transaction.account_id;
        showAccountChangeWarning = false;
        restoreCategory(transaction.category_id);
        isEditModalOpen = true;
    };

    const handleEditSubmit = (e: Event): void => {
        e.preventDefault();
        const submitData = {
            ...editedTransaction,
            amount: Number(editedTransaction.amount),
            category_id: selectedSubcategory?.id || selectedCategory?.id || null,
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
            <p class="{widgetTitleStyle}">{activeFilters.length > 0 ? t('transactions.filtered') : $activeAccount ? $activeAccount.name : t('accounts.allAccounts')} {t('transactions.transactionsWord')} {isLoaded ? `(${filteredFlattenedTransactions.length})` : ''}</p>
        </div>

        <div class="flex items-center gap-2">
            <!-- Mobile filter button -->
            <button
                onclick={() => isFilterSheetOpen = true}
                class="md:hidden btn-icon relative"
                aria-label={t('transactions.openFilters')}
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
                    <li class="py-8 text-center text-sm" style="color: oklch(var(--muted-foreground));">{t('transactions.noTransactions')}</li>
                {:else}
                    {#each paginatedTransactions as transaction (transaction.id)}
                        {@const accountCurrency = $accounts.find(a => a.id === transaction.account_id)?.currency || Currency.EUR}
                        {@const category = $categories.find(c => c.id === transaction.category_id)}
                        {@const categoryParent = category?.parent_id ? $categories.find(c => c.id === category.parent_id) : null}
                        {@const displayMobileCat = categoryParent ?? category}
                        <li
                            in:fly={{ y: 20, duration: 200 }}
                            class="flex items-center gap-3 px-3 py-3 rounded-lg"
                            style="background-color: oklch(var(--card)); border: 1px solid oklch(var(--border));"
                        >
                            {#if category?.icon}
                                <SolarIcon name={category.icon} size={14} class="flex-shrink-0" style="color: {normalizeColor(category.hex_color)};" />
                            {:else}
                                <span
                                    class="size-2.5 rounded-full flex-shrink-0"
                                    style="background-color: {normalizeColor(category?.hex_color)};"
                                    aria-hidden="true"
                                ></span>
                            {/if}
                            <div class="flex flex-col flex-1 min-w-0">
                                <span class="text-sm font-medium truncate" style="color: oklch(var(--foreground));">{transaction.title}</span>
                                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                                    {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{#if displayMobileCat?.name} · {displayMobileCat.name}{/if}
                                </span>
                            </div>
                            {#if transaction.excluded}
                                <span class="inline-flex items-center flex-shrink-0" title={t('activityModal.dontCountInStats')} aria-label={t('activityModal.dontCountInStats')} style="color: oklch(var(--muted-foreground)); opacity: 0.7;">
                                    <EyeOff class="size-3.5" aria-hidden="true" />
                                </span>
                            {/if}
                            <span
                                class="text-sm font-semibold tabular-nums flex-shrink-0"
                                style="color: {transaction.income ? 'oklch(var(--success))' : 'oklch(var(--danger))'}; {transaction.excluded ? 'opacity: 0.6;' : ''}"
                            >
                                <span class="sr-only">{transaction.income ? t('common.income') : t('common.expense')}:</span>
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
                        <span class="text-xs font-medium" style="color: oklch(var(--muted-foreground));">{t('transactions.activeFilters')}:</span>
                        {#each activeFilters as filter}
                            <div
                                class="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs"
                                style="background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand)); border: 1px solid oklch(var(--brand) / 0.25);"
                            >
                                <span class="capitalize">{filter}</span>
                                <button
                                    onclick={(e) => clearFilter(filter, e)}
                                    class="opacity-70 hover:opacity-100 transition-opacity"
                                    aria-label={`Clear ${filter} filter`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                                </button>
                            </div>
                        {/each}
                        <button
                            onclick={(e) => clearAllFilters(e)}
                            class="text-xs transition-opacity underline underline-offset-2 opacity-60 hover:opacity-100"
                            style="color: oklch(var(--muted-foreground));"
                        >
                            {t('common.clearAll')}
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
                        <tr style="border-bottom: 1px solid oklch(var(--border));">
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center gap-1 relative">
                                    <span>{t('common.date')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('date', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.date ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterByDate')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'date'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-72 rounded-lg z-50"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-3">
                                                <div class="flex flex-col gap-3">
                                                    <div class="flex gap-1.5 pb-2" style="border-bottom: 1px solid oklch(var(--border));">
                                                        {#each [
                                                            { type: DateFilterType.EXACT, label: t('transactions.exactDate') },
                                                            { type: DateFilterType.INTERVAL, label: t('transactions.dateRange') },
                                                            { type: DateFilterType.PRESET, label: t('transactions.presets') },
                                                        ] as tab}
                                                            <button
                                                                onclick={(e) => { e.stopPropagation(); dateFilterType = tab.type; }}
                                                                class="px-2.5 py-1 text-xs rounded-md transition-colors"
                                                                style="{dateFilterType === tab.type
                                                                    ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand)); border: 1px solid oklch(var(--brand) / 0.25);'
                                                                    : 'background-color: oklch(var(--surface-hover)); color: oklch(var(--muted-foreground)); border: 1px solid transparent;'}"
                                                            >
                                                                {tab.label}
                                                            </button>
                                                        {/each}
                                                    </div>

                                                    {#if dateFilterType === DateFilterType.EXACT}
                                                        <div class="flex flex-col gap-2">
                                                            <label for="filter-exact-date" class="text-xs" style="color: oklch(var(--muted-foreground));">{t('transactions.exactDateLabel')}</label>
                                                            <input
                                                                id="filter-exact-date"
                                                                type="date"
                                                                bind:value={exactDate}
                                                                class="input-base"
                                                            />
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.INTERVAL}
                                                        <div class="flex flex-col gap-2">
                                                            <span class="text-xs" style="color: oklch(var(--muted-foreground));">{t('transactions.dateRangeLabel')}</span>
                                                            <div class="flex gap-2 items-center">
                                                                <input
                                                                    type="date"
                                                                    bind:value={dateRange.start}
                                                                    aria-label={t('common.startDate')}
                                                                    class="input-base"
                                                                />
                                                                <span class="text-xs shrink-0" style="color: oklch(var(--muted-foreground));">{t('common.to')}</span>
                                                                <input
                                                                    type="date"
                                                                    bind:value={dateRange.end}
                                                                    aria-label={t('common.endDate')}
                                                                    class="input-base"
                                                                />
                                                            </div>
                                                        </div>
                                                    {:else if dateFilterType === DateFilterType.PRESET}
                                                        <div class="flex flex-col gap-2">
                                                            <span class="text-xs" style="color: oklch(var(--muted-foreground));">{t('transactions.presetPeriods')}</span>
                                                            <div class="grid grid-cols-2 gap-1.5">
                                                                {#each TRANSACTION_DATE_PRESET_OPTIONS as preset}
                                                                    <button
                                                                        onclick={(e) => { e.stopPropagation(); applyDatePreset(preset); }}
                                                                        class="px-2 py-1.5 text-sm rounded-md transition-colors"
                                                                        style="{dateFilterPreset === preset
                                                                            ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand)); border: 1px solid oklch(var(--brand) / 0.25);'
                                                                            : 'background-color: oklch(var(--surface-hover)); color: oklch(var(--foreground)); border: 1px solid oklch(var(--border));'}"
                                                                    >
                                                                        {DATE_FILTER_PRESET_LABEL[preset] ?? preset}
                                                                    </button>
                                                                {/each}
                                                            </div>
                                                        </div>
                                                    {/if}

                                                    <div class="flex justify-end gap-2 pt-2" style="border-top: 1px solid oklch(var(--border));">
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
                                                            class="btn-secondary py-1.5 px-3 text-sm"
                                                        >
                                                            {t('common.clear')}
                                                        </button>
                                                        <button
                                                            onclick={(e) => { e.stopPropagation(); applyDateFilter(); openFilterDropdown = null; }}
                                                            class="btn-brand py-1.5 px-3 text-sm"
                                                        >
                                                            {t('common.apply')}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center gap-1 relative">
                                    <span>{t('common.name')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('name', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.name ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterByName')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'name'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-64 rounded-lg z-50"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-2">
                                                <input
                                                    type="text"
                                                    bind:value={filters.name}
                                                    placeholder={t('transactions.filterNamesPlaceholder')}
                                                    class="input-base"
                                                />
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center gap-1 relative">
                                    <span>{t('transactions.category')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('category', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.category ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterByCategory')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'category'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-52 rounded-lg z-50 max-h-64 overflow-y-auto"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-1.5 flex flex-col gap-0.5">
                                                <button
                                                    onclick={(e) => { e.stopPropagation(); filters.category = ''; }}
                                                    class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors flex items-center gap-2"
                                                    style="{filters.category === ''
                                                        ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));'
                                                        : 'color: oklch(var(--foreground));'}"
                                                >
                                                    <span class="size-2 rounded-full shrink-0 opacity-30" style="background-color: oklch(var(--muted-foreground));"></span>
                                                    {t('transactions.allCategories')}
                                                </button>
                                                {#each $categories.filter(c => !c.parent_id) as cat}
                                                    {@const color = cat.hex_color?.replace('0xff', '#') ?? '#888888'}
                                                    <button
                                                        onclick={(e) => { e.stopPropagation(); filters.category = cat.name; }}
                                                        class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors flex items-center gap-2"
                                                        style="{filters.category === cat.name
                                                            ? `background-color: ${color}22; color: ${color};`
                                                            : 'color: oklch(var(--foreground));'}"
                                                    >
                                                        <span
                                                            class="size-2 rounded-full shrink-0"
                                                            style="background-color: {color};"
                                                        ></span>
                                                        {cat.name}
                                                    </button>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center gap-1 relative">
                                    <span>{t('common.subcategory')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('subcategory', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.subcategory ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterBySubcategory')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'subcategory'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-52 rounded-lg z-50 max-h-60 overflow-y-auto"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-1.5 flex flex-col gap-0.5">
                                                <button
                                                    onclick={(e) => { e.stopPropagation(); filters.subcategory = ''; }}
                                                    class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors"
                                                    style="{filters.subcategory === ''
                                                        ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));'
                                                        : 'color: oklch(var(--foreground));'}"
                                                >
                                                    {t('transactions.allSubcategories')}
                                                </button>
                                                {#each $categories.filter(c => c.parent_id && $categories.find(p => p.id === c.parent_id)?.name === filters.category) as subcat}
                                                    <button
                                                        onclick={(e) => { e.stopPropagation(); filters.subcategory = subcat.name; }}
                                                        class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors"
                                                        style="{filters.subcategory === subcat.name
                                                            ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));'
                                                            : 'color: oklch(var(--foreground));'}"
                                                    >
                                                        {subcat.name}
                                                    </button>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            {#if !$activeAccount}
                                <th scope="col" class="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                    <div class="flex items-center gap-1 relative">
                                        <span>{t('transactions.account')}</span>
                                        <button
                                            onclick={(e) => toggleFilterDropdown('account', e)}
                                            class="filter-button p-0.5 rounded transition-colors"
                                            style="color: {filters.account ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                            aria-label={t('transactions.filterByAccount')}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                        </button>

                                        {#if openFilterDropdown === 'account'}
                                            <div
                                                transition:fly={{ y: -6, duration: 140 }}
                                                class="filter-dropdown fixed w-52 rounded-lg z-50 max-h-60 overflow-y-auto"
                                                style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                            >
                                                <div class="p-1.5 flex flex-col gap-0.5">
                                                    <button
                                                        onclick={(e) => { e.stopPropagation(); filters.account = ''; }}
                                                        class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors flex items-center gap-2"
                                                        style="{filters.account === ''
                                                            ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));'
                                                            : 'color: oklch(var(--foreground));'}"
                                                    >
                                                        <span class="size-2 rounded-full shrink-0 opacity-30" style="background-color: oklch(var(--muted-foreground));"></span>
                                                        {t('accounts.allAccounts')}
                                                    </button>
                                                    {#each $accounts as account (account.id)}
                                                        {@const color = account.hex_color?.replace('0xff', '#') ?? '#888888'}
                                                        <button
                                                            onclick={(e) => { e.stopPropagation(); filters.account = account.name; }}
                                                            class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors flex items-center gap-2"
                                                            style="{filters.account === account.name
                                                                ? `background-color: ${color}22; color: ${color};`
                                                                : 'color: oklch(var(--foreground));'}"
                                                        >
                                                            <span
                                                                class="size-2 rounded-full shrink-0"
                                                                style="background-color: {color};"
                                                            ></span>
                                                            {account.name}
                                                        </button>
                                                    {/each}
                                                </div>
                                            </div>
                                        {/if}
                                    </div>
                                </th>
                            {/if}
                            <th scope="col" class="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center justify-end gap-1 relative">
                                    <span>{t('common.amount')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('amount', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.amount ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterByAmount')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'amount'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-64 rounded-lg z-50"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-3 flex flex-col gap-3">
                                                <div class="flex flex-col gap-1.5">
                                                    <label for="filter-amount-type" class="text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">{t('transactions.amountFilterType')}</label>
                                                    <select
                                                        id="filter-amount-type"
                                                        bind:value={amountFilterType}
                                                        class="input-base cursor-pointer"
                                                    >
                                                        <option value="contains">{t('transactions.contains')}</option>
                                                        <option value="exact">{t('transactions.exact')}</option>
                                                        <option value="interval">{t('transactions.range')}</option>
                                                        <option value="comparison">{t('transactions.comparison')}</option>
                                                    </select>
                                                </div>

                                                {#if amountFilterType === AmountFilterType.EXACT}
                                                    <div class="flex flex-col gap-1.5">
                                                        <label for="filter-exact-amount" class="text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">{t('transactions.exactAmountLabel')}</label>
                                                        <input
                                                            id="filter-exact-amount"
                                                            type="number"
                                                            bind:value={exactAmount}
                                                            placeholder={t('transactions.enterExactAmount')}
                                                            step="0.01"
                                                            class="input-base"
                                                        />
                                                    </div>
                                                {:else if amountFilterType === AmountFilterType.INTERVAL}
                                                    <div class="flex flex-col gap-1.5">
                                                        <span class="text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">{t('transactions.amountRangeLabel')}</span>
                                                        <div class="flex gap-2 items-center">
                                                            <input
                                                                type="number"
                                                                bind:value={amountRange.min}
                                                                placeholder="Min"
                                                                step="0.01"
                                                                class="input-base"
                                                            />
                                                            <span class="text-xs shrink-0" style="color: oklch(var(--muted-foreground));">{t('common.to')}</span>
                                                            <input
                                                                type="number"
                                                                bind:value={amountRange.max}
                                                                placeholder="Max"
                                                                step="0.01"
                                                                class="input-base"
                                                            />
                                                        </div>
                                                    </div>
                                                {:else if amountFilterType === AmountFilterType.COMPARISON}
                                                    <div class="flex flex-col gap-1.5">
                                                        <span class="text-xs font-medium uppercase tracking-wider" id="compare-amount-label" style="color: oklch(var(--muted-foreground));">{t('transactions.compareAmount')}</span>
                                                        <div class="flex gap-2 items-center" role="group" aria-labelledby="compare-amount-label">
                                                            <select
                                                                bind:value={amountComparison.operator}
                                                                aria-label={t('transactions.compareAmount')}
                                                                class="input-base cursor-pointer shrink-0"
                                                            >
                                                                <option value="gt">{t('transactions.greaterThan')}</option>
                                                                <option value="lt">{t('transactions.lessThan')}</option>
                                                                <option value="eq">{t('transactions.equalTo')}</option>
                                                            </select>
                                                            <input
                                                                type="number"
                                                                bind:value={amountComparison.value}
                                                                placeholder={t('transactions.value')}
                                                                step="0.01"
                                                                aria-label={t('common.comparisonValue')}
                                                                class="input-base"
                                                            />
                                                        </div>
                                                    </div>
                                                {/if}

                                                <div class="flex justify-end gap-2 pt-2" style="border-top: 1px solid oklch(var(--border));">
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
                                                        class="btn-secondary py-1.5 px-3 text-sm"
                                                    >
                                                        {t('common.clear')}
                                                    </button>
                                                    <button
                                                        onclick={(e) => { e.stopPropagation(); applyAmountFilter(); openFilterDropdown = null; }}
                                                        class="btn-brand py-1.5 px-3 text-sm"
                                                    >
                                                        {t('common.apply')}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-center text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">
                                <div class="flex items-center justify-center gap-1 relative">
                                    <span>{t('common.type')}</span>
                                    <button
                                        onclick={(e) => toggleFilterDropdown('type', e)}
                                        class="filter-button p-0.5 rounded transition-colors"
                                        style="color: {filters.type !== TransactionDirectionFilter.ALL ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground) / 0.6)'};"
                                        aria-label={t('transactions.filterByType')}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
                                    </button>

                                    {#if openFilterDropdown === 'type'}
                                        <div
                                            transition:fly={{ y: -6, duration: 140 }}
                                            class="filter-dropdown fixed w-44 rounded-lg z-50"
                                            style="top: {dropdownAnchor.top}px; left: {dropdownAnchor.left}px; background-color: oklch(var(--popover)); border: 1px solid oklch(var(--border)); box-shadow: var(--shadow-lg);"
                                        >
                                            <div class="p-1.5 flex flex-col gap-0.5">
                                                {#each [
                                                    { value: TransactionDirectionFilter.ALL, label: t('transactions.allTypes'), icon: null },
                                                    { value: TransactionDirectionFilter.INCOME, label: t('common.income'), icon: 'up' },
                                                    { value: TransactionDirectionFilter.EXPENSE, label: t('common.expense'), icon: 'down' },
                                                ] as opt}
                                                    <button
                                                        onclick={(e) => { e.stopPropagation(); filters.type = opt.value; }}
                                                        class="w-full px-2.5 py-1.5 text-left text-sm rounded-md transition-colors flex items-center gap-2"
                                                        style="{filters.type === opt.value
                                                            ? 'background-color: oklch(var(--brand) / 0.1); color: oklch(var(--brand));'
                                                            : 'color: oklch(var(--foreground));'}"
                                                    >
                                                        {#if opt.icon === 'up'}
                                                            <Triangle class="size-3 text-transparent fill-success shrink-0" />
                                                        {:else if opt.icon === 'down'}
                                                            <Triangle class="size-3 rotate-180 text-transparent fill-danger shrink-0" />
                                                        {:else}
                                                            <span class="size-3 shrink-0"></span>
                                                        {/if}
                                                        {opt.label}
                                                    </button>
                                                {/each}
                                            </div>
                                        </div>
                                    {/if}
                                </div>
                            </th>
                            <th scope="col" class="px-4 py-2 text-right text-xs font-medium uppercase tracking-wider" style="color: oklch(var(--muted-foreground));">{t('common.actions')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {#each paginatedTransactions as transaction, index}
                            {@const accountCurrency = $accounts.find(a => a.id === transaction.account_id)?.currency || Currency.EUR}
                            {@const tableCat = $categories.find(c => c.id === transaction.category_id)}
                            {@const tableParentCat = tableCat?.parent_id ? $categories.find(c => c.id === tableCat.parent_id) : null}
                            {@const displayCat = tableParentCat ?? tableCat}
                            {@const displaySubcat = tableCat?.parent_id ? tableCat : null}
                            <tr
                                in:fly={{ y: 100, duration: 500, delay: index * 30 }}
                                class="transition-colors"
                                style="border-bottom: 1px solid oklch(var(--border) / 0.6);"
                                onmouseenter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'}
                                onmouseleave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = ''}
                            >
                                <td class="px-4 py-3 text-sm" style="color: oklch(var(--muted-foreground));">{new Date(transaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                                <td class="px-4 py-3">
                                    <span class="inline-flex items-center gap-1.5">
                                        <span class="text-sm font-medium" style="color: oklch(var(--foreground));">{transaction.title}</span>
                                        {#if transaction.excluded}
                                            <span class="inline-flex items-center" title={t('activityModal.dontCountInStats')} aria-label={t('activityModal.dontCountInStats')} style="color: oklch(var(--muted-foreground)); opacity: 0.7;">
                                                <EyeOff class="size-3.5" aria-hidden="true" />
                                            </span>
                                        {/if}
                                    </span>
                                </td>
                                <td class="px-4 py-3 text-sm">
                                    {#if displayCat}
                                        <div class="flex items-center gap-2">
                                            {#if displayCat.icon}
                                                <SolarIcon name={displayCat.icon} size={13} class="shrink-0" style="color: {normalizeColor(displayCat.hex_color)};" />
                                            {:else}
                                                <div class="size-2 rounded-full shrink-0" style="background-color: {normalizeColor(displayCat.hex_color)};"></div>
                                            {/if}
                                            <span style="color: oklch(var(--foreground));">{displayCat.name}</span>
                                        </div>
                                    {:else}
                                        <span style="color: oklch(var(--muted-foreground));">-</span>
                                    {/if}
                                </td>
                                <td class="px-4 py-3 text-sm">
                                    {#if displaySubcat}
                                        <div class="flex items-center gap-2">
                                            {#if displaySubcat.icon}
                                                <SolarIcon name={displaySubcat.icon} size={13} class="shrink-0" style="color: {normalizeColor(displaySubcat.hex_color)};" />
                                            {:else}
                                                <div class="size-2 rounded-full shrink-0" style="background-color: {normalizeColor(displaySubcat.hex_color)};"></div>
                                            {/if}
                                            <span style="color: oklch(var(--muted-foreground));">{displaySubcat.name}</span>
                                        </div>
                                    {:else}
                                        <span style="color: oklch(var(--muted-foreground));">-</span>
                                    {/if}
                                </td>
                                {#if !$activeAccount}
                                    <td class="px-4 py-3 text-sm font-medium" style="color: {getAccountColor(transaction.account_id) ?? 'oklch(var(--muted-foreground))'};">{getAccountName(transaction.account_id)}</td>
                                {/if}
                                <td class="px-4 py-3 text-sm text-right {transaction.income ? 'text-green-500' : 'text-red-500'}" style="{transaction.excluded ? 'opacity: 0.6;' : ''}">
                                    {transaction.income ? '+' : '-'}{@html formatAmount(transaction.amount, currencySymbolsMap[accountCurrency as Currency])}
                                </td>
                                <td class="px-4 py-3 text-center">
                                    {#if transaction.income}
                                        <Triangle class="size-3 mx-auto text-transparent fill-green-500" aria-hidden="true" />
                                        <span class="sr-only">{t('common.income')}</span>
                                    {:else}
                                        <Triangle class="size-3 mx-auto rotate-180 text-transparent fill-red-500" aria-hidden="true" />
                                        <span class="sr-only">{t('common.expense')}</span>
                                    {/if}
                                </td>
                                <td class="px-4 py-3 text-right">
                                    <div class="flex items-center justify-end">
                                        <button
                                            onclick={() => copyTarget.set(transaction)}
                                            class="btn-icon size-8 p-0"
                                            aria-label="{t('common.copy')} {transaction.title}"
                                        >
                                            <Copy class="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            onclick={() => openEditModal(transaction)}
                                            class="btn-icon size-8 p-0"
                                            aria-label="{t('common.edit')} {transaction.title}"
                                        >
                                            <SquarePen class="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                            onclick={() => toggleDeleteConfirmationModal(transaction)}
                                            class="btn-icon size-8 p-0 hover:text-[oklch(var(--danger))]"
                                            aria-label="{t('common.delete')} {transaction.title}"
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
                    <div class="py-8 text-center">
                        <p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('transactions.noTransactionsMatchFilters')}</p>
                        <button
                            onclick={(e) => clearAllFilters(e)}
                            class="mt-2 text-sm font-medium transition-opacity opacity-80 hover:opacity-100"
                            style="color: oklch(var(--brand));"
                        >
                            {t('transactions.clearAllFilters')}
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
                {searchSummary.count !== 1 ? t('common.results') : t('common.result')}
            </span>
            {#if searchSummary.expenses > 0}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    {t('transactions.spent')}: <span class="font-semibold" style="color: oklch(var(--danger));">-{@html formatAmount(searchSummary.expenses, searchSummary.symbol)}</span>
                </span>
            {/if}
            {#if searchSummary.income > 0}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    {t('transactions.received')}: <span class="font-semibold" style="color: oklch(var(--success));">+{@html formatAmount(searchSummary.income, searchSummary.symbol)}</span>
                </span>
            {/if}
            {#if searchSummary.expenses > 0 && searchSummary.income > 0}
                {@const net = searchSummary.income - searchSummary.expenses}
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">
                    {t('transactions.net')}: <span class="font-semibold" style="color: {net >= 0 ? 'oklch(var(--success))' : 'oklch(var(--danger))'}">{net >= 0 ? '+' : '-'}{@html formatAmount(Math.abs(net), searchSummary.symbol)}</span>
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
        aria-label={t('transactions.filterTransactions')}
        tabindex="-1"
    >
        <div
            class="card rounded-b-none"
            style="border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding-bottom: env(safe-area-inset-bottom);"
        >
            <div class="card-header">
                <p class="section-title">{t('transactions.filters')}</p>
                <button onclick={() => isFilterSheetOpen = false} class="btn-icon" aria-label={t('transactions.closeFilters')}>
                    <X class="size-4" aria-hidden="true" />
                </button>
            </div>
            <div class="card-body flex flex-col gap-5">
                <div class="form-group">
                    <span class="label-base" id="mobile-filter-type-label">{t('common.type')}</span>
                    <div class="flex gap-2" role="group" aria-labelledby="mobile-filter-type-label">
                        {#each [
                            { value: TransactionDirectionFilter.ALL, label: t('common.all') },
                            { value: TransactionDirectionFilter.INCOME, label: t('common.income') },
                            { value: TransactionDirectionFilter.EXPENSE, label: t('common.expense') }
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
                    <span class="label-base" id="mobile-filter-date-label">{t('transactions.datePeriod')}</span>
                    <div class="grid grid-cols-2 gap-2" role="group" aria-labelledby="mobile-filter-date-label">
                        <button
                            onclick={() => { dateFilterPreset = DateFilterPresets.NONE; filters.date = ''; }}
                            class="py-2 text-sm rounded-lg transition-colors duration-[--duration-fast]"
                            style="background-color: {filters.date === '' ? 'oklch(var(--brand) / 0.1)' : 'oklch(var(--surface-hover))'}; color: {filters.date === '' ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'}; border: 1px solid {filters.date === '' ? 'oklch(var(--brand) / 0.3)' : 'oklch(var(--border))'};"
                        >
                            {t('transactions.allTime')}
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
                    <label for="mobile-filter-category" class="label-base">{t('transactions.category')}</label>
                    <select id="mobile-filter-category" bind:value={filters.category} class="input-base cursor-pointer">
                        <option value="">{t('transactions.allCategories')}</option>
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
                        {t('common.clearAll')}
                    </button>
                    <button
                        onclick={() => isFilterSheetOpen = false}
                        class="btn-brand flex-1 justify-center"
                    >
                        {t('common.apply')}
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}

<!-- Edit modal -->
<Modal isOpen={isEditModalOpen} onClose={() => isEditModalOpen = false} title={t('transactions.editTransaction')}>
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">{t('transactions.editTransaction')}</p>
            </div>
            <button onclick={() => isEditModalOpen = false} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <form class="card-body flex flex-col gap-5" onsubmit={handleEditSubmit}>
            <div class="form-group">
                <label for="big-edit-title" class="label-base">{t('common.title')}</label>
                <input type="text" id="big-edit-title" bind:value={editedTransaction.title} required class="input-base" />
            </div>

            <div class="flex gap-4">
                <div class="form-group">
                    <span id="big-edit-type-label" class="label-base">{t('common.type')}</span>
                    <div class="flex gap-1 p-1 rounded-lg" role="group" aria-labelledby="big-edit-type-label" style="background-color: oklch(var(--surface-hover));">
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = false}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{!editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            {t('common.expense')} <Triangle class="size-3 rotate-180 text-transparent fill-danger" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onclick={() => editedTransaction.income = true}
                            class="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                            style="{editedTransaction.income ? 'background-color: oklch(var(--card)); box-shadow: var(--shadow-card);' : ''}"
                        >
                            {t('common.income')} <Triangle class="size-3 text-transparent fill-success" aria-hidden="true" />
                        </button>
                    </div>
                </div>

                <div class="form-group flex-1">
                    <label for="big-edit-amount" class="label-base">{t('common.amount')}</label>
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
                <label for="big-edit-date" class="label-base">{t('common.date')}</label>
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
                <label class="label-base flex items-center gap-1.5">
                    <ArrowRightLeft class="size-3.5" aria-hidden="true" /> {t('transactions.account')}
                </label>
                <AccountSelect
                    bind:selectedAccountId={editedTransaction.account_id}
                    onchange={() => showAccountChangeWarning = originalAccountId !== editedTransaction.account_id}
                />
                {#if showAccountChangeWarning}
                    <div class="warning-box mt-1">{t('transactions.movingWarning')}</div>
                {/if}
            </div>

            <CategorySelect bind:selectedCategory bind:selectedSubcategory />

            <label class="flex items-center gap-2 cursor-pointer text-sm select-none" style="color: oklch(var(--muted-foreground));">
                <input type="checkbox" bind:checked={editedTransaction.excluded} class="size-4 cursor-pointer accent-current" />
                <span>{t('activityModal.dontCountInStats')}</span>
            </label>

            <div class="flex justify-end gap-2 pt-1">
                <button type="button" onclick={() => isEditModalOpen = false} class="btn-ghost">{t('common.cancel')}</button>
                <button type="submit" class="btn-brand">{t('common.saveChanges')}</button>
            </div>
        </form>
    </div>
</Modal>

<Modal isOpen={isDeleteConfirmationModalOpen} onClose={toggleDeleteConfirmationModal} title={t('transactions.deleteTransaction')}>
	<div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
		<div class="card-header">
			<p class="section-title">{t('transactions.deleteTransaction')}</p>
		</div>
		<div class="card-body flex flex-col gap-5">
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('transactions.deleteConfirm')} {t('common.cannotBeUndone')}</p>
			<div class="flex flex-row justify-end gap-2">
				<button
					onclick={() => toggleDeleteConfirmationModal()}
					class="btn-ghost"
				>
					{t('common.cancel')}
				</button>
				<button
					onclick={() => {
						if (deleteConfirmationModalTransaction) {
							void deleteTransaction(deleteConfirmationModalTransaction);
							toggleDeleteConfirmationModal();
						}
					}}
					class="btn-danger"
				>
					{t('common.delete')}
				</button>
			</div>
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