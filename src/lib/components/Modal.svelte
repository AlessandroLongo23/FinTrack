<script lang="ts">
    import { fade, fly } from 'svelte/transition';
    import type { Snippet } from 'svelte';

    let {
        isOpen = false,
        onClose = () => {},
        isInstantTransition = false,
        closeOnOutsideClick = true,
        children
    }: { isOpen?: boolean; onClose?: () => void; isInstantTransition?: boolean; closeOnOutsideClick?: boolean; children: Snippet } = $props();

    const handleBackdropClick = (e: Event) => {
        if (closeOnOutsideClick && e.target === e.currentTarget) onClose();
    };
</script>

{#if isOpen}
    <!-- Backdrop -->
    <div
        class="fixed inset-0 flex items-center justify-center"
        style="background-color: oklch(0 0 0 / 0.45); backdrop-filter: blur(4px); z-index: var(--z-modal);"
        onclick={handleBackdropClick}
        role="presentation"
        transition:fade|local={{ duration: isInstantTransition ? 0 : 120 }}
    >
        <!-- Modal content — children provide their own card wrapper -->
        <div
            class="w-full max-w-lg mx-4"
            style="color: oklch(var(--foreground));"
            transition:fly|local={{ y: 24, duration: isInstantTransition ? 0 : 300 }}
        >
            {@render children()}
        </div>
    </div>
{/if}
