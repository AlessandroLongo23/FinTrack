<script lang="ts">
    import AccountSwitcher from '$lib/components/layout/AccountSwitcher.svelte';
    import type { User } from '$lib/types';

    let { user }: { user: User | null } = $props();
</script>

<div
    class="md:hidden sticky top-0 px-4 py-2 border-b border-border flex items-center"
    style="background-color: oklch(var(--card) / 0.97); backdrop-filter: blur(8px); z-index: var(--z-elevated);"
>
    <AccountSwitcher {user} />
</div>
