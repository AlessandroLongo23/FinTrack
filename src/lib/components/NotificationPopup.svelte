<script lang="ts">
    import { fly } from 'svelte/transition';
    import { CheckCircle, Info, AlertTriangle } from 'lucide-svelte';
    import type { NotificationType } from '$lib/types';

    let {
        message = '',
        type = 'info',
        duration = 3000,
        position = 'bottom-right'
    }: { message?: string; type?: NotificationType; duration?: number; position?: string } = $props();

    const positions: Record<string, string> = {
        'top-right':  'top-4 right-4',
        'top-center': 'top-4 left-1/2 -translate-x-1/2',
        'bottom-right': 'bottom-4 right-4',
        'center':     'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
    };

    /** Maps type → badge class from the design system */
    const typeClass: Record<string, string> = {
        info:    'badge-neutral',
        success: 'badge-success',
        error:   'badge-danger'
    };

    const Icon = $derived(
        type === 'info'    ? Info :
        type === 'success' ? CheckCircle :
        AlertTriangle
    );
</script>

<div
    class="fixed {positions[position]} card flex items-center gap-2 px-4 py-3 text-sm font-medium"
    style="z-index: var(--z-toast); box-shadow: var(--shadow-lg);"
    role="alert"
    aria-live="assertive"
    transition:fly={{ x: position.includes('right') ? 300 : 0, y: position.includes('bottom') ? 300 : 0, duration: 300 }}
>
    <span class={typeClass[type] ?? 'badge-neutral'}>
        <Icon class="size-4" aria-hidden="true" />
    </span>
    {message}
</div>
