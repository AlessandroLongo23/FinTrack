<script lang="ts">
    import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-svelte';
    import { monthNames } from '$lib/data.svelte';
    import type { DateGroupedTransactions } from '$lib/types';

    let {
        years,
        filteredTransactions,
        yearIndex: selectedYearIndex,
        monthIndex: selectedMonthIndex,
        onSelect
    }: {
        years: string[];
        filteredTransactions: DateGroupedTransactions;
        yearIndex: number;
        monthIndex: number;
        onSelect: (yearIndex: number, monthIndex: number) => void;
    } = $props();

    let isOpen = $state(false);
    let pickerYear = $state('');

    function toggle() {
        if (!isOpen) {
            pickerYear = years[selectedYearIndex] ?? '';
        }
        isOpen = !isOpen;
    }

    function prevYear() {
        const idx = years.indexOf(pickerYear);
        if (idx > 0) pickerYear = years[idx - 1];
    }

    function nextYear() {
        const idx = years.indexOf(pickerYear);
        if (idx < years.length - 1) pickerYear = years[idx + 1];
    }

    // Month numbers (0-11) that have data for the currently viewed picker year
    let availableMonthNums = $derived(
        pickerYear ? Object.keys(filteredTransactions[pickerYear] || {}).map(Number) : []
    );

    // The actual month number (0-11) currently selected in the list
    let selectedMonthNum = $derived.by(() => {
        const yearStr = years[selectedYearIndex];
        if (!yearStr) return -1;
        const monthKeys = Object.keys(filteredTransactions[yearStr] || {})
            .sort((a, b) => Number(a) - Number(b));
        return Number(monthKeys[selectedMonthIndex] ?? -1);
    });

    let selectedYear = $derived(years[selectedYearIndex] ?? '');

    let triggerLabel = $derived.by(() => {
        const yearStr = years[selectedYearIndex];
        if (!yearStr) return '';
        const monthKeys = Object.keys(filteredTransactions[yearStr] || {})
            .sort((a, b) => Number(a) - Number(b));
        const monthNum = Number(monthKeys[selectedMonthIndex] ?? -1);
        if (monthNum < 0 || !monthNames[monthNum]) return '';
        return `${monthNames[monthNum].full} ${yearStr}`;
    });

    let canGoPrev = $derived(years.indexOf(pickerYear) > 0);
    let canGoNext = $derived(years.indexOf(pickerYear) < years.length - 1);

    function selectMonth(monthNum: number) {
        if (!availableMonthNums.includes(monthNum)) return;
        const yearIdx = years.indexOf(pickerYear);
        const monthKeys = Object.keys(filteredTransactions[pickerYear] || {})
            .sort((a, b) => Number(a) - Number(b));
        const monthIdx = monthKeys.indexOf(String(monthNum));
        if (monthIdx === -1) return;
        onSelect(yearIdx, monthIdx);
        isOpen = false;
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') isOpen = false;
    }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="picker-root">
    {#if isOpen}
        <div
            class="picker-backdrop"
            onclick={() => isOpen = false}
            role="presentation"
        ></div>
    {/if}

    <!-- Trigger -->
    <button
        onclick={toggle}
        class="picker-trigger"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-label="Select month: {triggerLabel}"
    >
        <span class="picker-trigger-label">{triggerLabel}</span>
        <ChevronDown class="picker-chevron {isOpen ? 'picker-chevron--open' : ''}" aria-hidden="true" />
    </button>

    <!-- Dropdown -->
    {#if isOpen}
        <div class="picker-dropdown" role="dialog" aria-label="Month picker">
            <!-- Year navigation -->
            <div class="picker-year-row">
                <button
                    onclick={prevYear}
                    disabled={!canGoPrev}
                    class="picker-year-btn"
                    aria-label="Previous year"
                >
                    <ChevronLeft class="size-3.5" aria-hidden="true" />
                </button>
                <span class="picker-year-label">{pickerYear}</span>
                <button
                    onclick={nextYear}
                    disabled={!canGoNext}
                    class="picker-year-btn"
                    aria-label="Next year"
                >
                    <ChevronRight class="size-3.5" aria-hidden="true" />
                </button>
            </div>

            <!-- Month grid — 3 columns × 4 rows -->
            <div class="picker-grid">
                {#each monthNames as month, i}
                    {@const isAvailable = availableMonthNums.includes(i)}
                    {@const isSelected = pickerYear === selectedYear && i === selectedMonthNum}
                    <button
                        onclick={() => selectMonth(i)}
                        disabled={!isAvailable}
                        class="picker-month"
                        class:picker-month--selected={isSelected}
                        class:picker-month--disabled={!isAvailable}
                        aria-pressed={isSelected}
                        aria-label="{month.full}{!isAvailable ? ' (no data)' : ''}"
                    >
                        {month.abbr}
                    </button>
                {/each}
            </div>
        </div>
    {/if}
</div>

<style>
    .picker-root {
        position: relative;
    }

    /* ── Backdrop ── */
    .picker-backdrop {
        position: fixed;
        inset: 0;
        z-index: 99;
    }

    /* ── Trigger button ── */
    .picker-trigger {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.5rem;
        border-radius: var(--radius-sm);
        border: none;
        background: transparent;
        color: oklch(var(--foreground));
        cursor: pointer;
        transition:
            background var(--duration-fast) var(--ease-standard),
            color var(--duration-fast);
    }
    .picker-trigger:hover {
        background: oklch(var(--surface-hover));
    }
    .picker-trigger:focus-visible {
        outline: 2px solid oklch(var(--brand) / 0.35);
        outline-offset: 2px;
    }
    .picker-trigger:active {
        background: oklch(var(--surface-hover));
        transform: scale(0.98);
    }

    .picker-trigger-label {
        font-size: 0.875rem;
        font-weight: 600;
        letter-spacing: -0.01em;
    }

    /* ── Chevron ── */
    :global(.picker-chevron) {
        width: 0.875rem;
        height: 0.875rem;
        opacity: 0.45;
        transition:
            transform var(--duration-base) var(--ease-spring),
            opacity var(--duration-fast);
    }
    :global(.picker-chevron--open) {
        transform: rotate(180deg);
        opacity: 0.7;
    }

    /* ── Dropdown panel ── */
    .picker-dropdown {
        position: absolute;
        left: 50%;
        top: calc(100% + 6px);
        transform: translateX(-50%);
        z-index: 100;
        min-width: 196px;
        background: oklch(var(--card));
        border: 1px solid oklch(var(--border));
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        animation: picker-appear 150ms var(--ease-spring) both;
        overflow: hidden;
    }

    @keyframes picker-appear {
        from {
            opacity: 0;
            transform: translateX(-50%) scale(0.96) translateY(-6px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) scale(1) translateY(0);
        }
    }

    /* ── Year row ── */
    .picker-year-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem 0.5rem 0.5rem 0.5rem;
        border-bottom: 1px solid oklch(var(--border));
    }

    .picker-year-label {
        font-size: 0.8125rem;
        font-weight: 700;
        letter-spacing: -0.02em;
        color: oklch(var(--foreground));
        min-width: 3rem;
        text-align: center;
    }

    .picker-year-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 1.625rem;
        height: 1.625rem;
        border-radius: var(--radius-sm);
        border: none;
        background: transparent;
        color: oklch(var(--muted-foreground));
        cursor: pointer;
        transition: background var(--duration-fast), color var(--duration-fast);
    }
    .picker-year-btn:hover:not(:disabled) {
        background: oklch(var(--surface-hover));
        color: oklch(var(--foreground));
    }
    .picker-year-btn:disabled {
        opacity: 0.25;
        cursor: not-allowed;
    }

    /* ── Month grid ── */
    .picker-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 3px;
        padding: 0.5rem;
    }

    .picker-month {
        padding: 0.45rem 0.25rem;
        border-radius: var(--radius-sm);
        border: none;
        background: transparent;
        font-size: 0.8125rem;
        font-weight: 500;
        color: oklch(var(--foreground));
        cursor: pointer;
        text-align: center;
        transition:
            background var(--duration-fast) var(--ease-standard),
            color var(--duration-fast);
    }
    .picker-month:not(.picker-month--disabled):not(.picker-month--selected):hover {
        background: oklch(var(--surface-hover));
    }
    .picker-month:focus-visible {
        outline: 2px solid oklch(var(--brand) / 0.35);
        outline-offset: 1px;
    }
    .picker-month--selected {
        background: oklch(var(--brand));
        color: oklch(var(--brand-foreground));
        font-weight: 600;
    }
    .picker-month--selected:hover {
        background: oklch(var(--brand-hover));
    }
    .picker-month--disabled {
        opacity: 0.22;
        cursor: not-allowed;
    }
</style>
