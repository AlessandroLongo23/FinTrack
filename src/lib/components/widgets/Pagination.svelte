<script lang="ts">
    import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from 'lucide-svelte';
    import { t } from '$lib/i18n';

    interface Props {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        pageSize: number;
        onPageChange: (page: number) => void;
    }

    let { currentPage, totalPages, totalItems, pageSize, onPageChange }: Props = $props();

    const visiblePages = $derived.by((): (number | null)[] => {
        if (totalPages <= 7) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        if (currentPage <= 4) {
            return [1, 2, 3, 4, 5, null, totalPages];
        }

        if (currentPage >= totalPages - 3) {
            return [1, null, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
        }

        return [1, null, currentPage - 1, currentPage, currentPage + 1, null, totalPages];
    });

    const startItem = $derived((currentPage - 1) * pageSize + 1);
    const endItem = $derived(Math.min(currentPage * pageSize, totalItems));
</script>

<div class="flex items-center justify-between px-1 py-2">
    <!-- Item count -->
    <p class="text-xs" style="color: oklch(var(--muted-foreground));">
        {#if totalItems === 0}
            {t('common.noResults')}
        {:else}
            {startItem}–{endItem} {t('common.of')} {totalItems}
        {/if}
    </p>

    <!-- Controls -->
    <div class="flex items-center gap-1">
        <!-- First page -->
        <button
            class="btn-icon h-8 w-8"
            onclick={() => onPageChange(1)}
            disabled={currentPage === 1}
            aria-label={t('common.goToFirstPage')}
        >
            <ChevronsLeft size={15} aria-hidden="true" />
        </button>

        <!-- Previous page -->
        <button
            class="btn-icon h-8 w-8"
            onclick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label={t('common.goToPreviousPage')}
        >
            <ChevronLeft size={15} aria-hidden="true" />
        </button>

        <!-- Page numbers -->
        {#each visiblePages as page}
            {#if page === null}
                <span class="px-1 text-sm" style="color: oklch(var(--muted-foreground));">…</span>
            {:else}
                <button
                    class="page-btn h-8 min-w-8 px-2 rounded-lg text-sm font-medium"
                    class:page-btn-active={page === currentPage}
                    onclick={() => onPageChange(page)}
                    aria-label="{t('common.goToPage')} {page}"
                    aria-current={page === currentPage ? 'page' : undefined}
                >
                    {page}
                </button>
            {/if}
        {/each}

        <!-- Next page -->
        <button
            class="btn-icon h-8 w-8"
            onclick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            aria-label={t('common.goToNextPage')}
        >
            <ChevronRight size={15} aria-hidden="true" />
        </button>

        <!-- Last page -->
        <button
            class="btn-icon h-8 w-8"
            onclick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages || totalPages === 0}
            aria-label={t('common.goToLastPage')}
        >
            <ChevronsRight size={15} aria-hidden="true" />
        </button>
    </div>
</div>

<style>
    .page-btn {
        color: oklch(var(--muted-foreground));
        transition: background-color var(--duration-base) var(--ease-standard),
                    color var(--duration-base) var(--ease-standard);
    }

    .page-btn:hover {
        background-color: oklch(var(--surface-hover));
        color: oklch(var(--foreground));
    }

    .page-btn:focus-visible {
        outline: 2px solid oklch(var(--brand));
        outline-offset: 2px;
    }

    .page-btn-active {
        background-color: oklch(var(--brand));
        color: oklch(var(--brand-foreground));
    }

    .page-btn-active:hover {
        background-color: oklch(var(--brand-hover));
        color: oklch(var(--brand-foreground));
    }

    button:disabled {
        opacity: 0.35;
        cursor: not-allowed;
        pointer-events: none;
    }
</style>
