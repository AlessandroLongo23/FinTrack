<script lang="ts">
    import { baseCurrency, currencySymbolsMap } from '$lib/stores/currency';
    import { accounts, activeAccount } from '$lib/stores/accounts';
    import { selectedTimeFrame } from '$lib/stores/filters.svelte';
    import { graphState } from '$lib/stores/graphState.svelte';
    import { exchangeRates } from '$lib/stores/exchangeRates';
    import { transactions } from '$lib/stores/transactions';
    import { formatAmount } from '$lib/utils/format.svelte';
    import { ArrowUp, ArrowDown, Equal, TrendingUp } from 'lucide-svelte';
    import { monthNames } from '$lib/data.svelte';
    import { createEventDispatcher } from 'svelte';
    import { Chart } from 'chart.js/auto';
    import { Currency, GraphInterval, type SelectedTimeFrame } from '$lib/types';
    import { t } from '$lib/i18n';

    import ChartTooltip from '$lib/components/ChartTooltip.svelte';
    import type { Transaction } from '$lib/types';

    const dispatch = createEventDispatcher<{ timeFrameSelected: SelectedTimeFrame | null }>();

    // ── State ─────────────────────────────────────────────────────────────────
    let canvas: HTMLCanvasElement | undefined = $state();
    let chart: Chart | undefined;
    let tooltipVisible = $state(false);
    let tooltipData = $state({
        title: '',
        balance: 0,
        change: 0,
        x: 0,
        y: 0,
        dataIndex: 0,
        isProjected: false,
        projectedMean: 0,
        currentBalance: 0,
        projectedSigma1Low: 0,
        projectedSigma1High: 0,
        projectedSigma2Low: 0,
        projectedSigma2High: 0,
        projectedSigma3Low: 0,
        projectedSigma3High: 0,
    });
    let isAllAccountsView = $derived(!$activeAccount);
    let selectedPointIndex: number | null = $state(null);

    // ── Projection type ───────────────────────────────────────────────────────
    interface ProjectionResult {
        futurePeriods: number;
        futureDates: Date[];
        /** index 0 = anchor (last historical balance); index 1..N = future steps */
        mean: number[];
        s1lo: number[];
        s1hi: number[];
        s2lo: number[];
        s2hi: number[];
        s3lo: number[];
        s3hi: number[];
    }

    // ── Effects ───────────────────────────────────────────────────────────────
    $effect(() => {
        if ($transactions) renderChart();
    });

    $effect(() => {
        if (graphState.selectedInterval || graphState.selectedMonths) renderChart();
    });

    $effect(() => {
        if ($baseCurrency) renderChart();
    });

    $effect(() => {
        // Re-render when projection toggle or computed projection changes
        void graphState.showProjection;
        void projectionComputed;
        renderChart();
    });

    $effect(() => {
        if (!graphState.canProject) graphState.showProjection = false;
    });

    // ── Helpers ───────────────────────────────────────────────────────────────
    const formatDateLabel = (date: Date, interval: GraphInterval, isFull: boolean = false): string => {
        switch (interval) {
            case GraphInterval.Daily:
                return isFull
                    ? `${date.getDate()} ${monthNames[date.getMonth()].full} ${date.getFullYear()}`
                    : `${date.getDate()} ${monthNames[date.getMonth()].abbr}`;
            case GraphInterval.Weekly: {
                const weekNum: number = Math.floor(date.getDate() / 7) + 1;
                return isFull
                    ? `W${weekNum} ${monthNames[date.getMonth()].full} ${date.getFullYear()}`
                    : `W${weekNum} ${monthNames[date.getMonth()].abbr}`;
            }
            case GraphInterval.Monthly:
                return isFull
                    ? `${monthNames[date.getMonth()].full} ${date.getFullYear()}`
                    : monthNames[date.getMonth()].abbr;
        }
    };

    const handleTimeFrameSelection = (index: number | null): void => {
        if (index === selectedPointIndex) {
            selectedPointIndex = null;
            selectedTimeFrame.set(null);
            dispatch('timeFrameSelected', null);
        } else if (index != null) {
            selectedPointIndex = index;
            const selectedDate: Date = balanceData[index].date;

            let startDate: Date;
            let endDate: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 23, 59, 59);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
                const weekStart: number = selectedDate.getDate() - selectedDate.getDay();
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), weekStart + 6, 23, 59, 59);
            } else {
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59);
            }

            const timeFrame: SelectedTimeFrame = {
                start: startDate,
                end: endDate,
                label: formatDateLabel(selectedDate, graphState.selectedInterval, true),
                granularity: graphState.selectedInterval,
            };

            selectedTimeFrame.set(timeFrame);
            dispatch('timeFrameSelected', timeFrame);
        }
    };

    const convertToBaseCurrency = (amount: number, currency: string): number => {
        if (currency === $baseCurrency) return amount;
        if ($baseCurrency === Currency.EUR) return amount / $exchangeRates[currency];
        if (currency === Currency.EUR) return amount * $exchangeRates[$baseCurrency];
        return (amount / $exchangeRates[currency]) * $exchangeRates[$baseCurrency];
    };

    // ── Derived: historical balance data ──────────────────────────────────────
    let balanceData = $derived.by(() => {
        let initialBalance = 0;
        const today = new Date();
        const periods = graphState.selectedMonths;

        let startDate: Date;
        if (graphState.selectedInterval === GraphInterval.Daily) {
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (periods - 1));
        } else if (graphState.selectedInterval === GraphInterval.Weekly) {
            startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((periods - 1) * 7));
        } else {
            startDate = new Date(today.getFullYear(), today.getMonth() - (periods - 1), 1);
        }

        const pastTransactions = $transactions.filter((tx) => new Date(tx.date) < startDate);
        pastTransactions.forEach((tx) => {
            let amount: number = Number(tx.amount);
            const currency: string = $accounts.find((a) => a.id === tx.account_id)!.currency;
            if (isAllAccountsView && currency !== $baseCurrency) amount = convertToBaseCurrency(amount, currency);
            initialBalance += tx.income ? amount : -amount;
        });

        const periodsArray: { balance: number; date: Date }[] = [];
        for (let i = periods - 1; i >= 0; i--) {
            let date: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
                date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (i * 7));
            } else {
                date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            }
            periodsArray.push({ balance: initialBalance, date });
        }

        const periodTransactions: Transaction[] = $transactions
            .filter((tx) => {
                const d = new Date(tx.date);
                return d >= startDate && d <= today;
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        let runningBalance: number = initialBalance;
        let txIndex = 0;
        for (let i = 0; i < periodsArray.length; i++) {
            const periodEnd =
                i < periodsArray.length - 1
                    ? periodsArray[i + 1].date
                    : new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

            while (txIndex < periodTransactions.length) {
                const txDate = new Date(periodTransactions[txIndex].date);
                if (txDate < periodEnd) {
                    const tx = periodTransactions[txIndex];
                    let amount = Number(tx.amount);
                    const currency = $accounts.find((a) => a.id === tx.account_id)!.currency;
                    if (isAllAccountsView && currency !== $baseCurrency) amount = convertToBaseCurrency(amount, currency);
                    runningBalance += tx.income ? amount : -amount;
                    txIndex++;
                } else {
                    break;
                }
            }
            periodsArray[i].balance = runningBalance;
        }

        return periodsArray;
    });

    // ── Projection guard ──────────────────────────────────────────────────────
    $effect(() => { graphState.canProject = balanceData.length >= 4; });

    // ── Derived: Monte Carlo projection ───────────────────────────────────────
    let projectionComputed = $derived.by<ProjectionResult | null>(() => {
        if (!graphState.canProject || !graphState.showProjection) return null;

        const N_SIMULATIONS = 500;
        const data = balanceData;

        // Compute period-to-period balance deltas from historical data
        const deltas: number[] = [];
        for (let i = 1; i < data.length; i++) {
            deltas.push(data[i].balance - data[i - 1].balance);
        }
        if (deltas.length < 3) return null;

        const futurePeriods = Math.ceil(graphState.selectedMonths / 2);
        const lastBalance = data[data.length - 1].balance;
        const lastDate = data[data.length - 1].date;

        // Build future date labels using the same period grid as historical data
        const futureDates: Date[] = [];
        for (let i = 1; i <= futurePeriods; i++) {
            let d: Date;
            if (graphState.selectedInterval === GraphInterval.Daily) {
                d = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() + i);
            } else if (graphState.selectedInterval === GraphInterval.Weekly) {
                d = new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() + i * 7);
            } else {
                d = new Date(lastDate.getFullYear(), lastDate.getMonth() + i, 1);
            }
            futureDates.push(d);
        }

        // Bootstrap resampling: draw random historical deltas for each simulation step.
        // simResults[step] = array of N_SIMULATIONS balance values at that step.
        // step 0 = anchor (all sims start from lastBalance).
        const simResults: number[][] = Array.from({ length: futurePeriods + 1 }, () => []);
        for (let sim = 0; sim < N_SIMULATIONS; sim++) {
            simResults[0].push(lastBalance);
        }
        for (let step = 1; step <= futurePeriods; step++) {
            for (let sim = 0; sim < N_SIMULATIONS; sim++) {
                const randomDelta = deltas[Math.floor(Math.random() * deltas.length)];
                simResults[step].push(simResults[step - 1][sim] + randomDelta);
            }
        }

        // Extract percentile bands at each future step.
        // Using empirical percentiles that match ±1σ / ±2σ / ±3σ of a normal distribution.
        const percentile = (arr: number[], p: number): number => {
            const sorted = [...arr].sort((a, b) => a - b);
            const idx = (p / 100) * (sorted.length - 1);
            const lo = Math.floor(idx);
            const hi = Math.ceil(idx);
            return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
        };

        const mean: number[] = [];
        const s1lo: number[] = [];
        const s1hi: number[] = [];
        const s2lo: number[] = [];
        const s2hi: number[] = [];
        const s3lo: number[] = [];
        const s3hi: number[] = [];

        for (let step = 0; step <= futurePeriods; step++) {
            const col = simResults[step];
            mean.push(percentile(col, 50));
            s1lo.push(percentile(col, 15.87)); // −1σ ≈ 15.87th percentile
            s1hi.push(percentile(col, 84.13)); // +1σ ≈ 84.13th percentile
            s2lo.push(percentile(col, 2.28));  // −2σ ≈ 2.28th percentile
            s2hi.push(percentile(col, 97.72)); // +2σ ≈ 97.72nd percentile
            s3lo.push(percentile(col, 0.13));  // −3σ ≈ 0.13th percentile
            s3hi.push(percentile(col, 99.87)); // +3σ ≈ 99.87th percentile
        }

        return { futurePeriods, futureDates, mean, s1lo, s1hi, s2lo, s2hi, s3lo, s3hi };
    });

    // ── Derived: aria label ───────────────────────────────────────────────────
    let chartAriaLabel = $derived.by(() => {
        if (!balanceData || balanceData.length === 0) return t('graph.balanceChartNoData');
        const latest = balanceData[balanceData.length - 1];
        const symbol = currencySymbolsMap[$baseCurrency as Currency] ?? '';
        return `${t('graph.balanceChart')}: ${symbol}${latest?.balance?.toFixed(2) ?? '0.00'}.`;
    });

    // ── renderChart ───────────────────────────────────────────────────────────
    const renderChart = (): void => {
        if (!canvas) return;
        const ctx: CanvasRenderingContext2D | null = canvas.getContext('2d');
        if (!ctx) return;

        if (chart) chart.destroy();

        // Snapshot reactive values used inside the closure (plugin, tooltip, etc.)
        const proj = projectionComputed;
        const histLen = balanceData.length;
        const accentColor = $activeAccount ? $activeAccount.hex_color : '#71717a';

        // ── Y-axis range: cover historical + full projection bands ────────────
        const allYValues = balanceData.map((d) => d.balance);
        if (proj) {
            allYValues.push(...proj.s3hi, ...proj.s3lo);
        }
        const yMin = Math.min(...allYValues);
        const yMax = Math.max(...allYValues);
        const yPad = (yMax - yMin) * 0.08;

        // ── Combined x-axis labels: historical + future ───────────────────────
        const futureLabels = proj
            ? proj.futureDates.map((d) => formatDateLabel(d, graphState.selectedInterval))
            : [];
        const allLabels = [
            ...balanceData.map((d) => formatDateLabel(d.date, graphState.selectedInterval)),
            ...futureLabels,
        ];

        // ── Helper: build a projection series array ───────────────────────────
        // values[0] = anchor at x-index (histLen-1)
        // values[1..] = future steps at x-indices histLen, histLen+1, ...
        // Historical x-indices 0..(histLen-2) are null.
        const buildProjectionSeries = (values: number[]): (number | null)[] => {
            return [...Array(histLen - 1).fill(null), ...values];
        };

        // ── Projection datasets ───────────────────────────────────────────────
        // Dataset index layout (MUST stay in this order for fill targets to work):
        //  [0] historical balance
        //  [1] projected mean (dashed line)
        //  [2] 1σ upper boundary   ← fill target for [3]
        //  [3] 1σ lower            → fill: { target: 2 }
        //  [4] 2σ upper boundary   ← fill target for [5]
        //  [5] 2σ lower            → fill: { target: 4 }
        //  [6] 3σ upper boundary   ← fill target for [7]
        //  [7] 3σ lower            → fill: { target: 6 }
        const projDatasets = proj
            ? [
                  // [1] Projected mean — dashed line connecting from last historical point
                  {
                      label: 'Projected Mean',
                      data: buildProjectionSeries(proj.mean),
                      borderColor: accentColor + 'CC',
                      backgroundColor: 'transparent',
                      borderDash: [6, 4],
                      borderWidth: 2,
                      fill: false,
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 8,
                  },
                  // [2] 1σ upper boundary (invisible line, serves as fill target for [3])
                  {
                      label: '1σ Upper',
                      data: buildProjectionSeries(proj.s1hi),
                      borderColor: 'transparent',
                      backgroundColor: 'transparent',
                      borderWidth: 0,
                      fill: false,
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
                  // [3] 1σ lower → fills the area between this and dataset[2]
                  {
                      label: '1σ Band',
                      data: buildProjectionSeries(proj.s1lo),
                      borderColor: 'transparent',
                      backgroundColor: accentColor + '40',
                      borderWidth: 0,
                      fill: { target: 2 },
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
                  // [4] 2σ upper boundary (invisible line, fill target for [5])
                  {
                      label: '2σ Upper',
                      data: buildProjectionSeries(proj.s2hi),
                      borderColor: 'transparent',
                      backgroundColor: 'transparent',
                      borderWidth: 0,
                      fill: false,
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
                  // [5] 2σ lower → fills the area between this and dataset[4]
                  {
                      label: '2σ Band',
                      data: buildProjectionSeries(proj.s2lo),
                      borderColor: 'transparent',
                      backgroundColor: accentColor + '26',
                      borderWidth: 0,
                      fill: { target: 4 },
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
                  // [6] 3σ upper boundary (invisible line, fill target for [7])
                  {
                      label: '3σ Upper',
                      data: buildProjectionSeries(proj.s3hi),
                      borderColor: 'transparent',
                      backgroundColor: 'transparent',
                      borderWidth: 0,
                      fill: false,
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
                  // [7] 3σ lower → fills the area between this and dataset[6]
                  {
                      label: '3σ Band',
                      data: buildProjectionSeries(proj.s3lo),
                      borderColor: 'transparent',
                      backgroundColor: accentColor + '12',
                      borderWidth: 0,
                      fill: { target: 6 },
                      tension: 0.3,
                      pointRadius: 0,
                      pointHitRadius: 0,
                  },
              ]
            : [];

        // ── Historical balance dataset [0] ────────────────────────────────────
        const historicalDataset = {
            label: 'Balance',
            data: [
                ...balanceData.map((d) => d.balance),
                // Null-pad to the right so all datasets share the same x-axis length
                ...(proj ? Array(proj.futurePeriods).fill(null) : []),
            ],
            borderColor: $activeAccount ? $activeAccount.hex_color : '#000000',
            backgroundColor: (context: any) => {
                const c = context.chart;
                const { ctx: cx, chartArea, scales } = c;
                if (!chartArea) return undefined;

                const zeroLineY = scales.y.getPixelForValue(0);
                const zeroLinePosition = Math.min(
                    1,
                    Math.max(0, (chartArea.bottom - zeroLineY) / (chartArea.bottom - chartArea.top))
                );

                const gradient: CanvasGradient = cx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
                gradient.addColorStop(0, $activeAccount ? $activeAccount.hex_color + '30' : '#00000030');
                gradient.addColorStop(zeroLinePosition, $activeAccount ? $activeAccount.hex_color + '00' : '#00000000');
                gradient.addColorStop(1, $activeAccount ? $activeAccount.hex_color + '30' : '#00000030');
                return gradient;
            },
            fill: true,
            tension: 0.4,
            pointRadius: (context: any) =>
                selectedPointIndex === context.dataIndex ? 6 : balanceData.length > 50 ? 0 : 2,
            pointBackgroundColor: (context: any) =>
                selectedPointIndex === context.dataIndex
                    ? ($activeAccount ? $activeAccount.hex_color + 'FF' : '#000000FF')
                    : ($activeAccount ? $activeAccount.hex_color : '#000000'),
            pointBorderColor: (context: any) =>
                selectedPointIndex === context.dataIndex ? '#ffffff' : 'transparent',
            pointBorderWidth: (context: any) => (selectedPointIndex === context.dataIndex ? 2 : 0),
            borderWidth: 2,
        };

        // ── Inline plugin: vertical "Now" divider line ────────────────────────
        const nowLabel = t('graph.nowLabel');
        const nowLinePlugin = {
            id: 'nowLine',
            afterDraw(chartInstance: any) {
                if (!proj) return;
                const { ctx: c, chartArea, scales } = chartInstance;

                // Draw at midpoint between the last historical and first future label
                const x0 = scales.x.getPixelForValue(histLen - 1);
                const x1 = scales.x.getPixelForValue(histLen);
                const x = (x0 + x1) / 2;

                c.save();
                c.beginPath();
                c.setLineDash([4, 4]);
                c.strokeStyle = '#a1a1aa';
                c.lineWidth = 1;
                c.moveTo(x, chartArea.top + 14);
                c.lineTo(x, chartArea.bottom);
                c.stroke();

                c.setLineDash([]);
                c.fillStyle = '#a1a1aa';
                c.font = '10px Inter, sans-serif';
                c.textAlign = 'center';
                c.fillText(nowLabel, x, chartArea.top + 10);
                c.restore();
            },
        };

        chart = new Chart(ctx, {
            type: 'line',
            plugins: [nowLinePlugin],
            data: {
                labels: allLabels,
                datasets: [historicalDataset, ...projDatasets],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index',
                },
                onClick: (_event, elements) => {
                    if (elements.length > 0) {
                        const index = elements[0].index;
                        // Only allow time-frame selection on historical points
                        if (index < histLen) handleTimeFrameSelection(index);
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        enabled: false,
                        position: 'nearest',
                        external: ({ tooltip: tt }) => {
                            if (!tt.opacity) {
                                tooltipVisible = false;
                                return;
                            }

                            const dataIndex = tt.dataPoints[0].dataIndex;
                            const isProjected = proj !== null && dataIndex >= histLen;

                            if (isProjected && proj) {
                                // step 0 = anchor at histLen-1; step 1 = histLen; etc.
                                const futureStep = dataIndex - histLen + 1;
                                tooltipData = {
                                    title: formatDateLabel(
                                        proj.futureDates[futureStep - 1],
                                        graphState.selectedInterval,
                                        true
                                    ),
                                    balance: proj.mean[futureStep],
                                    change: 0,
                                    x: tt.caretX,
                                    y: -200 + tt.caretY,
                                    dataIndex,
                                    isProjected: true,
                                    projectedMean: proj.mean[futureStep],
                                    currentBalance: balanceData[histLen - 1].balance,
                                    projectedSigma1Low: proj.s1lo[futureStep],
                                    projectedSigma1High: proj.s1hi[futureStep],
                                    projectedSigma2Low: proj.s2lo[futureStep],
                                    projectedSigma2High: proj.s2hi[futureStep],
                                    projectedSigma3Low: proj.s3lo[futureStep],
                                    projectedSigma3High: proj.s3hi[futureStep],
                                };
                            } else {
                                const currentBalance = balanceData[dataIndex].balance;
                                const previousBalance =
                                    dataIndex > 0 ? balanceData[dataIndex - 1].balance : currentBalance;

                                tooltipData = {
                                    title: formatDateLabel(
                                        balanceData[dataIndex].date,
                                        graphState.selectedInterval,
                                        true
                                    ),
                                    balance: currentBalance,
                                    change: currentBalance - previousBalance,
                                    x: tt.caretX,
                                    y: -120 + tt.caretY,
                                    dataIndex,
                                    isProjected: false,
                                    projectedMean: 0,
                                    currentBalance: 0,
                                    projectedSigma1Low: 0,
                                    projectedSigma1High: 0,
                                    projectedSigma2Low: 0,
                                    projectedSigma2High: 0,
                                    projectedSigma3Low: 0,
                                    projectedSigma3High: 0,
                                };
                            }

                            tooltipVisible = true;
                        },
                    },
                },
                scales: {
                    y: {
                        suggestedMin: yMin - yPad,
                        suggestedMax: yMax + yPad,
                        grid: { color: '#71717a20' },
                        ticks: {
                            color: '#71717a',
                            callback: (value) =>
                                `  ${value.toLocaleString()} ${currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)]}`,
                            stepSize: 2000,
                        },
                    },
                    x: {
                        grid: { color: '#71717a20' },
                        ticks: { color: '#71717a' },
                    },
                },
            },
        });
    };
</script>

<div class="relative w-full h-full">
    {#if selectedPointIndex !== null}
        <div class="absolute top-2 right-2 z-10">
            <button
                class="text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 px-2 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 transition-opacity duration-150"
                onclick={() => handleTimeFrameSelection(selectedPointIndex)}
            >
                {t('common.clearFilter')}
            </button>
        </div>
    {/if}

    <canvas bind:this={canvas} aria-label={chartAriaLabel}></canvas>

    <ChartTooltip visible={tooltipVisible} x={tooltipData.x} y={tooltipData.y} position="right">
        {#if tooltipData.isProjected}
            {@const sym = currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)]}
            {@const diff = tooltipData.projectedMean - tooltipData.currentBalance}
            <div class="min-w-72 p-3">
                <p class="text-sm font-medium text-foreground">{tooltipData.title}</p>
                <p class="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wide">
                    {t('graph.projectedLabel')}
                </p>
            </div>

            <hr class="w-full border-border" />

            <div class="flex flex-col gap-2 p-3">
                <!-- Projected balance + comparison vs now -->
                <div class="flex items-start justify-between gap-6">
                    <div class="flex items-center gap-2 pt-0.5">
                        <TrendingUp class="w-3 h-3 text-foreground shrink-0" />
                        <span class="text-xs text-muted-foreground">{t('graph.projectedBalance')}</span>
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-medium text-foreground">
                            {@html formatAmount(tooltipData.projectedMean, sym)}
                        </div>
                        <div class="text-xs mt-0.5 {diff >= 0 ? 'text-green-500' : 'text-red-500'}">
                            {diff >= 0 ? '+' : '−'}{@html formatAmount(Math.abs(diff), sym)}
                        </div>
                    </div>
                </div>

                <hr class="border-border" />

                <!-- Sigma confidence intervals -->
                <div class="flex items-center justify-between gap-4">
                    <span class="text-xs text-muted-foreground shrink-0">±1σ <span class="text-[10px] opacity-60">(68%)</span></span>
                    <span class="text-xs text-muted-foreground text-right">
                        {@html formatAmount(tooltipData.projectedSigma1Low, sym)} – {@html formatAmount(tooltipData.projectedSigma1High, sym)}
                    </span>
                </div>
                <div class="flex items-center justify-between gap-4">
                    <span class="text-xs text-muted-foreground shrink-0">±2σ <span class="text-[10px] opacity-60">(95%)</span></span>
                    <span class="text-xs text-muted-foreground text-right">
                        {@html formatAmount(tooltipData.projectedSigma2Low, sym)} – {@html formatAmount(tooltipData.projectedSigma2High, sym)}
                    </span>
                </div>
                <div class="flex items-center justify-between gap-4">
                    <span class="text-xs text-muted-foreground shrink-0">±3σ <span class="text-[10px] opacity-60">(99.7%)</span></span>
                    <span class="text-xs text-muted-foreground text-right">
                        {@html formatAmount(tooltipData.projectedSigma3Low, sym)} – {@html formatAmount(tooltipData.projectedSigma3High, sym)}
                    </span>
                </div>
            </div>
        {:else}
            {@const sym = currencySymbolsMap[$activeAccount ? ($activeAccount.currency as Currency) : ($baseCurrency as Currency)]}
            <div class="p-3">
                <p class="text-sm font-medium text-foreground">{tooltipData.title}</p>
            </div>

            <hr class="w-full border-border" />

            <div class="flex flex-col gap-2 p-3">
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        <Equal class="w-3 h-3 text-foreground" />
                        <span class="text-xs text-muted-foreground">{t('graph.balance')}</span>
                    </div>
                    <span class="text-sm font-medium text-foreground">
                        {@html formatAmount(tooltipData.balance, sym)}
                    </span>
                </div>
                <div class="flex items-center justify-between gap-4">
                    <div class="flex items-center gap-2">
                        {#if tooltipData.change >= 0}
                            <ArrowUp class="w-3 h-3 text-green-500" />
                            <span class="text-xs text-muted-foreground">{t('graph.increase')}</span>
                        {:else}
                            <ArrowDown class="w-3 h-3 text-red-500" />
                            <span class="text-xs text-muted-foreground">{t('graph.decrease')}</span>
                        {/if}
                    </div>
                    <span class="text-sm font-medium {tooltipData.change >= 0 ? 'text-green-500' : 'text-red-500'}">
                        {@html formatAmount(Math.abs(tooltipData.change), sym)}
                    </span>
                </div>
            </div>
        {/if}
    </ChartTooltip>
</div>
