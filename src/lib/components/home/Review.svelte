<script lang="ts">
    import { themeStore } from '$lib/stores/theme';
    import { BadgeCheck } from 'lucide-svelte';

    import type { Review as ReviewType } from '$lib/types';

    let { review }: { review: ReviewType } = $props();

    function getStars(rating: number): string {
        return '★'.repeat(rating) + '☆'.repeat(5 - rating);
    }
</script>

<div class="flex flex-col space-y-3 border border-zinc-200 dark:border-zinc-700 p-6 rounded-2xl bg-white dark:bg-zinc-900">
    <div class="flex items-center gap-3">
        <img
            alt={`${review.name} avatar`}
            class="rounded-full border border-zinc-200 dark:border-zinc-700"
            height="48"
            src="/placeholder-{$themeStore}.svg"
            style="aspect-ratio: 48/48; object-fit: cover;"
            width="48"
        />
        <div class="flex flex-col">
            <div class="flex items-center gap-2">
                <p class="font-semibold">{review.name}</p>
                <span class="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-900 px-2.5 py-0.5 text-xs font-medium text-zinc-800 dark:text-zinc-100">
                    {review.role}
                </span>
            </div>
            <div class="text-indigo-500 text-xl">{getStars(review.rating)}</div>
        </div>
    </div>
    <p class="italic text-zinc-800 dark:text-zinc-200 pl-4 border-l-1 border-zinc-900/50 dark:border-zinc-600">"{review.content}"</p>
    
    <div class="flex flex-row gap-2 justify-end items-center">
        <span class="text-sm text-zinc-600 dark:text-zinc-400">Verified Review</span>
        <BadgeCheck class="size-4 text-indigo-500" />
    </div>
</div>