<script lang="ts">
    import { BadgeCheck, Star } from 'lucide-svelte';
    import type { Review as ReviewType } from '$lib/types';

    let { review }: { review: ReviewType } = $props();

    const initials = $derived(
        review.name
            .split(' ')
            .map((w: string) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()
    );
</script>

<div class="review-card">
    <!-- Decorative quote mark -->
    <span class="review-quote" aria-hidden="true">"</span>

    <!-- Stars -->
    <div class="flex gap-0.5 mb-4">
        {#each Array(5) as _, i}
            <Star
                class="size-4 {i < review.rating ? 'fill-brand text-brand' : 'text-border'}"
                strokeWidth={i < review.rating ? 0 : 1.5}
            />
        {/each}
    </div>

    <!-- Review text -->
    <p class="review-content">"{review.content}"</p>

    <!-- Author -->
    <div class="review-author">
        <div class="review-avatar">{initials}</div>
        <div>
            <p class="text-sm font-semibold text-foreground">{review.name}</p>
            <div class="flex items-center gap-1.5 mt-0.5">
                <span class="text-xs text-muted-foreground">{review.role}</span>
                <span class="text-muted-foreground/40 text-xs select-none">·</span>
                <BadgeCheck class="size-3.5 text-brand" />
                <span class="text-xs text-muted-foreground">Verified</span>
            </div>
        </div>
    </div>
</div>

<style>
    .review-card {
        position: relative;
        display: flex;
        flex-direction: column;
        padding: 1.5rem;
        background-color: oklch(var(--card));
        border: 1px solid oklch(var(--border));
        border-left: 3px solid oklch(var(--brand) / 0.25);
        border-radius: var(--radius);
        overflow: hidden;
        box-shadow: var(--shadow-card);
        transition: box-shadow 0.2s var(--ease-out), transform 0.2s var(--ease-out);
    }

    .review-card:hover {
        box-shadow: var(--shadow-lg);
        transform: translateY(-2px);
    }

    .review-quote {
        position: absolute;
        top: 0.5rem;
        right: 1rem;
        font-size: 5rem;
        line-height: 1;
        color: oklch(var(--brand) / 0.07);
        font-family: Georgia, 'Times New Roman', serif;
        pointer-events: none;
        user-select: none;
        font-weight: 700;
    }

    .review-content {
        font-size: 0.9rem;
        line-height: 1.7;
        color: oklch(var(--foreground) / 0.82);
        flex: 1;
        margin-bottom: 1.25rem;
    }

    .review-author {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-top: auto;
    }

    .review-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 9999px;
        flex-shrink: 0;
        font-size: 0.75rem;
        font-weight: 700;
        background-color: oklch(var(--brand) / 0.1);
        color: oklch(var(--brand));
        border: 1px solid oklch(var(--brand) / 0.2);
        letter-spacing: 0.02em;
    }
</style>
