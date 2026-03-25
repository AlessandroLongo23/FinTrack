<script lang="ts">
    import { monthNames } from '$lib/data.svelte';
    import type { DateGroupedTransactions } from '$lib/types';
    import { tick } from 'svelte';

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

    // Flat chronological list of all available month-year pairs
    let allMonths = $derived(
        years.flatMap((year, yi) =>
            Object.keys(filteredTransactions[year] || {})
                .sort((a, b) => Number(a) - Number(b))
                .map((monthKey, mi) => ({
                    year,
                    yi,
                    mi,
                    monthNum: Number(monthKey),
                }))
        )
    );

    let selectedFlatIndex = $derived.by(() => {
        const yearStr = years[selectedYearIndex];
        if (!yearStr) return -1;
        const monthKeys = Object.keys(filteredTransactions[yearStr] || {})
            .sort((a, b) => Number(a) - Number(b));
        const monthNum = Number(monthKeys[selectedMonthIndex] ?? -1);
        return allMonths.findIndex(m => m.year === yearStr && m.monthNum === monthNum);
    });

    let scrollEl = $state<HTMLElement | null>(null);

    // Suppressed while user is actively scrolling/dragging so we don't
    // fight the user's input with a competing smooth-scroll animation.
    let isScrolling = false;

    async function centerSelected() {
        await tick();
        if (isScrolling || !scrollEl || selectedFlatIndex < 0) return;
        const items = scrollEl.querySelectorAll<HTMLElement>('.month-item');
        const item = items[selectedFlatIndex];
        if (!item) return;
        const containerRect = scrollEl.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const itemCenter = itemRect.left + itemRect.width / 2;
        const containerCenter = containerRect.left + containerRect.width / 2;
        scrollEl.scrollTo({ left: scrollEl.scrollLeft + (itemCenter - containerCenter), behavior: 'smooth' });
    }

    $effect(() => {
        selectedFlatIndex;
        centerSelected();
    });

    function scrollActions(node: HTMLElement) {
        let isDragging = false;
        let hasDragged = false;
        let startX = 0;
        let startScrollLeft = 0;
        let wheelEndTimer: ReturnType<typeof setTimeout> | null = null;

        // Find the item whose center is closest to the strip center and select it.
        function findAndSelectClosest() {
            const items = node.querySelectorAll<HTMLElement>('.month-item');
            const containerRect = node.getBoundingClientRect();
            const containerCenter = containerRect.left + containerRect.width / 2;
            let closestIdx = -1, closestDist = Infinity;
            items.forEach((item, i) => {
                const rect = item.getBoundingClientRect();
                const dist = Math.abs((rect.left + rect.width / 2) - containerCenter);
                if (dist < closestDist) { closestDist = dist; closestIdx = i; }
            });
            if (closestIdx < 0) return;
            const month = allMonths[closestIdx];
            if (month && closestIdx !== selectedFlatIndex) {
                onSelect(month.yi, month.mi);
            }
        }

        function onWheel(e: WheelEvent) {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
            e.preventDefault();
            isScrolling = true;
            node.scrollLeft += e.deltaY;
            findAndSelectClosest();
            if (wheelEndTimer) clearTimeout(wheelEndTimer);
            wheelEndTimer = setTimeout(() => {
                isScrolling = false;
                centerSelected();
            }, 180);
        }

        function onMouseDown(e: MouseEvent) {
            isDragging = true;
            isScrolling = true;
            hasDragged = false;
            startX = e.pageX;
            startScrollLeft = node.scrollLeft;
            node.style.cursor = 'grabbing';
            node.style.userSelect = 'none';
        }

        function onMouseMove(e: MouseEvent) {
            if (!isDragging) return;
            const dx = e.pageX - startX;
            if (Math.abs(dx) > 4) hasDragged = true;
            node.scrollLeft = startScrollLeft - dx;
            findAndSelectClosest();
        }

        function onMouseUp() {
            if (!isDragging) return;
            isDragging = false;
            isScrolling = false;
            node.style.cursor = '';
            node.style.userSelect = '';
            centerSelected();
            setTimeout(() => { hasDragged = false; }, 0);
        }

        function onClickCapture(e: MouseEvent) {
            if (hasDragged) { e.stopPropagation(); e.preventDefault(); }
        }

        node.addEventListener('wheel', onWheel, { passive: false });
        node.addEventListener('mousedown', onMouseDown);
        node.addEventListener('click', onClickCapture, true);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', onMouseUp);

        return {
            destroy() {
                node.removeEventListener('wheel', onWheel);
                node.removeEventListener('mousedown', onMouseDown);
                node.removeEventListener('click', onClickCapture, true);
                window.removeEventListener('mousemove', onMouseMove);
                window.removeEventListener('mouseup', onMouseUp);
                if (wheelEndTimer) clearTimeout(wheelEndTimer);
            }
        };
    }

    function opacity(dist: number) {
        if (dist === 0) return 1;
        if (dist === 1) return 0.45;
        if (dist === 2) return 0.22;
        return 0.1;
    }
</script>

<div class="strip-wrap">
    <div class="strip" bind:this={scrollEl} use:scrollActions>
        {#each allMonths as month, i}
            {@const dist = Math.abs(i - selectedFlatIndex)}
            {@const isSelected = dist === 0}
            {@const isYearStart = i === 0 || month.year !== allMonths[i - 1].year}
            {@const showYear = isYearStart || isSelected}
            <button
                class="month-item"
                class:selected={isSelected}
                style="--op: {opacity(dist)}"
                onclick={() => onSelect(month.yi, month.mi)}
                aria-pressed={isSelected}
                aria-label="{monthNames[month.monthNum]?.full ?? ''} {month.year}"
            >
                <span class="yr" class:yr-visible={showYear}>{month.year}</span>
                <span class="mo">
                    {isSelected
                        ? (monthNames[month.monthNum]?.full ?? '')
                        : (monthNames[month.monthNum]?.abbr ?? '')}
                </span>
            </button>
        {/each}
    </div>
</div>

<style>
    .strip-wrap {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        mask-image: linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%);
        -webkit-mask-image: linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%);
    }

    .strip {
        display: flex;
        align-items: center;
        overflow-x: auto;
        scrollbar-width: none;
        cursor: grab;
        padding-inline: 50%;
    }

    .strip:active {
        cursor: grabbing;
    }

    .strip::-webkit-scrollbar {
        display: none;
    }

    .month-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1px;
        padding: 0.2rem 0.625rem;
        border: none;
        background: transparent;
        cursor: pointer;
        border-radius: var(--radius-sm);
        flex-shrink: 0;
        opacity: var(--op, 1);
        transition: opacity 220ms ease;
    }

    .month-item:hover:not(.selected) {
        opacity: 0.7;
    }

    .month-item.selected {
        cursor: default;
    }

    .yr {
        font-size: 0.6rem;
        font-weight: 500;
        color: oklch(var(--muted-foreground));
        letter-spacing: 0.03em;
        line-height: 1;
        min-height: 0.75rem;
        visibility: hidden;
        white-space: nowrap;
    }

    .yr.yr-visible {
        visibility: visible;
    }

    .mo {
        font-size: 0.8rem;
        font-weight: 500;
        color: oklch(var(--foreground));
        line-height: 1.2;
        white-space: nowrap;
        letter-spacing: -0.01em;
    }

    .month-item.selected .mo {
        font-size: 0.875rem;
        font-weight: 700;
    }
</style>
