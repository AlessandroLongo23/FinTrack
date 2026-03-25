<script lang="ts">
    import { fade, fly } from 'svelte/transition';
    import type { Snippet } from 'svelte';

    let {
        isOpen = false,
        onClose = () => {},
        isInstantTransition = false,
        closeOnOutsideClick = true,
        title = '',
        triggerElement = undefined as HTMLElement | undefined,
        dialogClass = 'w-full max-w-lg mx-4',
        children
    }: {
        isOpen?: boolean;
        onClose?: () => void;
        isInstantTransition?: boolean;
        closeOnOutsideClick?: boolean;
        title?: string;
        triggerElement?: HTMLElement;
        dialogClass?: string;
        children: Snippet;
    } = $props();

    const handleBackdropClick = (e: Event) => {
        if (closeOnOutsideClick && e.target === e.currentTarget) onClose();
    };

    // Svelte action: traps Tab/Shift+Tab focus within the dialog and handles Escape.
    function focusTrap(node: HTMLElement) {
        const FOCUSABLE = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])'
        ].join(', ');

        const getFocusable = () => [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];

        // Focus the first focusable element on open
        const firstFocusable = getFocusable()[0];
        if (firstFocusable) {
            // Defer one tick so the element is visible in the DOM
            setTimeout(() => firstFocusable.focus(), 0);
        }

        function handleKeydown(e: KeyboardEvent) {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
                triggerElement?.focus();
                return;
            }
            if (e.key !== 'Tab') return;

            const focusable = getFocusable();
            if (focusable.length === 0) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (e.shiftKey) {
                if (document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                }
            } else {
                if (document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }

        node.addEventListener('keydown', handleKeydown);

        return {
            destroy() {
                node.removeEventListener('keydown', handleKeydown);
                // Return focus to the element that opened the modal
                triggerElement?.focus();
            }
        };
    }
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
        <!-- Dialog — children provide their own card wrapper -->
        <div
            class={dialogClass}
            style="color: oklch(var(--foreground));"
            role="dialog"
            aria-modal="true"
            aria-label={title || undefined}
            use:focusTrap
            transition:fly|local={{ y: 24, duration: isInstantTransition ? 0 : 300 }}
        >
            {@render children()}
        </div>
    </div>
{/if}
