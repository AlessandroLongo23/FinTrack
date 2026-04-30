<script lang="ts">
    import { widgetStyle, widgetTitleStyle } from '$lib/stores/appearance';
    import { transactions } from '$lib/stores/transactions';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { Currency } from '$lib/types';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { Receipt, Clock, X, EyeOff } from 'lucide-svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import { normalizeColor } from '$lib/utils/color';
    import { categories } from '$lib/stores/categories';
    import { t } from '$lib/i18n';

    import type { Category } from '$lib/types';

    let { selectedCategory }: { selectedCategory: Category | null } = $props();

    function formatDate(date: Date): string {
        if (!date || isNaN(date.getTime())) return 'Invalid date';
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function isValidDate(date: unknown): date is Date {
        return date instanceof Date && !isNaN(date.getTime());
    }

    function getTimeFrameLabel(): string {
        if (!$selectedTimeFrame) return '';
        if ($selectedTimeFrame.label) return $selectedTimeFrame.label;

        let startDate = null;
        let endDate = null;
        try {
            startDate = $selectedTimeFrame.start ? new Date($selectedTimeFrame.start) : null;
            endDate = $selectedTimeFrame.end ? new Date($selectedTimeFrame.end) : null;
        } catch (e) {
            return 'Selected period';
        }

        if (isValidDate(startDate) && isValidDate(endDate)) {
            return formatDate(startDate) + ' – ' + formatDate(endDate);
        }
        return 'Selected period';
    }

    const clearTimeFrame = () => selectedTimeFrame.set(null);

    let filteredTransactions = $derived.by(() => {
        if (!selectedCategory) return [];
        const category = selectedCategory;

        let filtered = $transactions.filter(transaction =>
            transaction.category_id !== null &&
            $categories
                .filter(c => c.name === category.name)
                .map(c => c.id)
                .includes(transaction.category_id)
        );

        if ($activeAccount) {
            filtered = filtered.filter(t => t.account_id === $activeAccount.id);
        }

        if ($selectedTimeFrame) {
            let startDate: Date | null = null;
            let endDate: Date | null = null;
            try {
                if ($selectedTimeFrame.start) startDate = new Date($selectedTimeFrame.start);
                if ($selectedTimeFrame.end)   endDate   = new Date($selectedTimeFrame.end);
            } catch (e) {
                console.error('Error parsing dates:', e);
            }

            if (startDate && endDate && isValidDate(startDate) && isValidDate(endDate)) {
                const startStr = startDate.toISOString().split('T')[0];
                const endStr   = endDate.toISOString().split('T')[0];
                filtered = filtered.filter(t => t.date >= startStr && t.date <= endStr);
            }
        }

        return filtered.sort((a, b) => {
            try {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                if (isValidDate(dateA) && isValidDate(dateB)) return dateB.getTime() - dateA.getTime();
                return 0;
            } catch {
                return 0;
            }
        });
    });

    function getAccountData(accountId: string) {
        const acc = $accounts?.find(a => a.id === accountId);
        return acc ? { name: acc.name, color: acc.hex_color } : null;
    }

    function getCategoryData(categoryId: string | null) {
        if (!categoryId) return null;
        return $categories.find(c => c.id === categoryId) ?? null;
    }
</script>

<div class="flex flex-col h-full {widgetStyle}">
    <!-- Header -->
    <div class="card-header">
        <div class="flex items-center gap-2">
            <Receipt class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>
                {selectedCategory ? selectedCategory.name : t('categories.title')} {t('categories.transactions')}
            </p>
        </div>

        {#if filteredTransactions.length > 0}
            <span class="badge-neutral">{filteredTransactions.length}</span>
        {/if}
    </div>

    <!-- Time frame filter pill -->
    {#if $selectedTimeFrame}
        <div class="flex items-center gap-2 px-4 py-2.5 border-b" style="border-color: oklch(var(--border));">
            <Clock class="size-3.5 flex-shrink-0" style="color: oklch(var(--muted-foreground));" aria-hidden="true" />
            <span class="text-xs flex-1" style="color: oklch(var(--muted-foreground));">
                {getTimeFrameLabel()}
            </span>
            <button
                onclick={clearTimeFrame}
                class="btn-icon size-5 p-0"
                aria-label={t('common.clearFilter')}
            >
                <X class="size-3" aria-hidden="true" />
            </button>
        </div>
    {/if}

    <!-- Transaction list -->
    <div class="flex flex-col h-full overflow-y-auto scroll-hidden">
        {#if filteredTransactions.length > 0}
            <div class="flex flex-col">
                {#each filteredTransactions as transaction (transaction.id)}
                    {@const cat = getCategoryData(transaction.category_id)}
                    {@const accountData = !$activeAccount ? getAccountData(transaction.account_id) : null}
                    {@const currencySymbol = currencySymbolsMap[$accounts.find(a => a.id === transaction.account_id)!.currency as Currency]}

                    <div
                        class="data-row flex items-center justify-between px-4 py-3 gap-3 border-b"
                        style="border-color: oklch(var(--border));"
                    >
                        <!-- Left: icon/dot + title + meta -->
                        <div class="flex items-start gap-2.5 min-w-0">
                            {#if cat?.icon}
                                <SolarIcon
                                    name={cat.icon}
                                    size={14}
                                    class="flex-shrink-0 mt-0.5"
                                    style="color: {normalizeColor(cat.hex_color)};"
                                />
                            {:else}
                                <div
                                    class="size-2 rounded-full flex-shrink-0 mt-1.5"
                                    style="background-color: {normalizeColor(cat?.hex_color)};"
                                    aria-hidden="true"
                                ></div>
                            {/if}

                            <div class="flex flex-col min-w-0">
                                <p class="text-sm font-medium truncate" style="color: oklch(var(--foreground));">
                                    {transaction.title}
                                </p>
                                <div class="flex items-center gap-1.5 flex-wrap">
                                    <p class="text-xs" style="color: oklch(var(--muted-foreground));">
                                        {formatDate(new Date(transaction.date))}
                                    </p>
                                    {#if accountData}
                                        <span class="badge-neutral" style="color: {accountData.color ?? 'oklch(var(--brand))'};">
                                            {accountData.name}
                                        </span>
                                    {/if}
                                </div>
                            </div>
                        </div>

                        <!-- Right: amount -->
                        <div class="flex items-center gap-2 flex-shrink-0">
                            {#if transaction.excluded}
                                <span class="inline-flex items-center" title={t('activityModal.dontCountInStats')} aria-label={t('activityModal.dontCountInStats')} style="color: oklch(var(--muted-foreground)); opacity: 0.7;">
                                    <EyeOff class="size-3.5" aria-hidden="true" />
                                </span>
                            {/if}
                            <p class="{transaction.amount < 0 ? 'amount-expense' : 'amount-income'}" style="{transaction.excluded ? 'opacity: 0.6;' : ''}">
                                {@html formatAmount(transaction.amount, currencySymbol)}
                            </p>
                        </div>
                    </div>
                {/each}
            </div>
        {:else if selectedCategory}
            <div class="flex flex-col items-center justify-center h-full gap-1.5 px-6 text-center">
                <p class="text-sm font-medium" style="color: oklch(var(--foreground));">{t('categories.noTransactions')}</p>
                {#if $selectedTimeFrame}
                    <p class="text-xs" style="color: oklch(var(--muted-foreground));">{t('categories.differentTimePeriod')}</p>
                {/if}
            </div>
        {:else}
            <div class="flex flex-col items-center justify-center h-full px-6 text-center">
                <p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('categories.selectCategory')}</p>
            </div>
        {/if}
    </div>
</div>
