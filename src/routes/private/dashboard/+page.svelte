<script lang="ts">
    import { Wallet, TrendingDown, TrendingUp, PiggyBank } from 'lucide-svelte';

    import SmallTransactionList from '$lib/components/widgets/SmallTransactionList.svelte';
    import AccountList from '$lib/components/widgets/AccountList.svelte';
    import TotalWorth from '$lib/components/widgets/TotalWorth.svelte';
    import PieChart from '$lib/components/widgets/PieChart.svelte';
    import Graph from '$lib/components/widgets/Graph.svelte';
    import KpiCard from '$lib/components/widgets/KpiCard.svelte';

    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { transactions } from '$lib/stores/transactions';
    import { budgets } from '$lib/stores/budgets';
    import { currencySymbolsMap, baseCurrency } from '$lib/stores/currency';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { forStats } from '$lib/utils.svelte';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { Currency, type Category, type SelectedTimeFrame } from '$lib/types';
    import { t } from '$lib/i18n';

    import type { User } from '$lib/types';

    interface PageData { user: User | null; }
    let { data }: { data: PageData } = $props();

    let selectedCategory: Category | null = $state(null);

    function handleCategorySelected(event: CustomEvent<Category | null>) {
        selectedCategory = event.detail;
    }

    function handleTimeFrameSelected(event: CustomEvent<SelectedTimeFrame | null>) {
        selectedTimeFrame.set(event.detail);
    }

    // ── KPI computations ──────────────────────────────────────────────────────
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const endOfMonth   = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString();

    /** Convert amount from any currency to baseCurrency using loaded exchange rates */
    function toBase(amount: number, currency: string): number {
        if (!currency || currency === $baseCurrency || !$exchangeRates[currency] && currency !== Currency.EUR) return amount;
        if (currency === $baseCurrency) return amount;
        if ($baseCurrency === Currency.EUR) return amount / $exchangeRates[currency];
        if (currency === Currency.EUR) return amount * $exchangeRates[$baseCurrency];
        return amount / $exchangeRates[currency] * $exchangeRates[$baseCurrency];
    }

    /** Stats-eligible transactions in the current calendar month (excludes flagged) */
    const monthlyTransactions = $derived(forStats($transactions).filter(t => {
        const d = t.date;
        return d >= startOfMonth && d <= endOfMonth;
    }));

    /** Total balance — each account converted to baseCurrency when in All Accounts mode */
    const totalBalance = $derived(
        $activeAccount
            ? $activeAccount.balance
            : $accounts.reduce((sum, a) => sum + toBase(a.balance ?? 0, a.currency), 0)
    );

    /** Monthly expenses — converted to baseCurrency when in All Accounts mode */
    const monthlyExpenses = $derived(
        monthlyTransactions.filter(t => !t.income).reduce((sum, t) => {
            const amount = Math.abs(t.amount);
            if ($activeAccount) return sum + amount;
            const acct = $accounts.find(a => a.id === t.account_id);
            return sum + toBase(amount, acct?.currency ?? $baseCurrency);
        }, 0)
    );

    /** Monthly income — converted to baseCurrency when in All Accounts mode */
    const monthlyIncome = $derived(
        monthlyTransactions.filter(t => t.income).reduce((sum, t) => {
            if ($activeAccount) return sum + t.amount;
            const acct = $accounts.find(a => a.id === t.account_id);
            return sum + toBase(t.amount, acct?.currency ?? $baseCurrency);
        }, 0)
    );

    /** Total budget remaining — budgets are per-account; empty when All Accounts */
    const totalBudgetRemaining = $derived(
        $budgets.reduce((sum, b) => {
            const spent = forStats($transactions)
                .filter(t => !t.income && t.date >= b.startDate && t.date <= b.endDate)
                .reduce((s, t) => s + Math.abs(t.amount), 0);
            return sum + Math.max(0, b.amount - spent);
        }, 0)
    );

    const symbol = $derived(currencySymbolsMap[($activeAccount?.currency as Currency) ?? ($baseCurrency as Currency)]);

    const fmt = (n: number) => formatAmount(n, symbol);
</script>

<div class="flex flex-col w-full md:h-[calc(100vh-5.25rem)] md:overflow-hidden p-4 gap-4">
    <!-- Row 1: KPI cards — 2×2 on mobile, 4-col on desktop -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 flex-shrink-0">
        <KpiCard
            label={t('dashboard.totalBalance')}
            value={fmt(totalBalance)}
            icon={Wallet}
            iconColor="#6366f1"
        />
        <KpiCard
            label={t('dashboard.monthlyExpenses')}
            value={fmt(monthlyExpenses)}
            icon={TrendingDown}
            iconColor="#ef4444"
        />
        <KpiCard
            label={t('dashboard.monthlyIncome')}
            value={fmt(monthlyIncome)}
            icon={TrendingUp}
            iconColor="#10b981"
        />
        <KpiCard
            label={t('dashboard.budgetRemaining')}
            value={fmt(totalBudgetRemaining)}
            icon={PiggyBank}
            iconColor="#f59e0b"
        />
    </div>

    <!-- Row 2: Main content — stacked on mobile, side-by-side on desktop -->
    <div class="flex flex-col md:flex-row gap-4 md:flex-1 md:min-h-0">
        <!-- Left column: charts -->
        <div class="flex flex-col gap-4 md:flex-1 md:min-w-0">
            <div class="h-72 md:flex-1 md:h-auto md:min-h-0">
                <Graph on:timeFrameSelected={handleTimeFrameSelected} />
            </div>
            <div class="h-72 md:flex-1 md:h-auto md:min-h-0">
                <PieChart pieSide="right" on:categorySelected={handleCategorySelected} />
            </div>
        </div>

        <!-- Right column: transaction list -->
        <div class="h-96 md:flex-1 md:min-w-0 md:h-full">
            <SmallTransactionList />
        </div>
    </div>
</div>
