<script lang="ts">
    import { fly } from 'svelte/transition';
    import { cubicOut } from 'svelte/easing';
    import { Home, Settings, LogOut, ChevronDown } from 'lucide-svelte';
    import AvatarIdenticon from './AvatarIdenticon.svelte';
    import type { User } from '$lib/types';
    import { t } from '$lib/i18n';

    let { user }: { user: User | null } = $props();

    let isOpen = $state(false);
    let wrapper: HTMLDivElement;

    function toggle() {
        isOpen = !isOpen;
    }

    function close() {
        isOpen = false;
    }

    $effect(() => {
        if (!isOpen) return;

        function handleClickOutside(e: MouseEvent) {
            if (wrapper && !wrapper.contains(e.target as Node)) {
                isOpen = false;
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    });
</script>

<div class="relative" bind:this={wrapper}>
    <!-- Avatar trigger -->
    <button
        onclick={toggle}
        class="avatar-btn flex items-center gap-1.5 rounded-full cursor-pointer"
        aria-label={t('userMenu.openMenu')}
        aria-expanded={isOpen}
        aria-haspopup="menu"
    >
        <AvatarIdenticon email={user?.email ?? ''} size={36} />
        <ChevronDown
            size={12}
            class="chevron"
            style="
                color: oklch(var(--muted-foreground));
                transition: transform var(--duration-base) var(--ease-standard);
                transform: rotate({isOpen ? '180deg' : '0deg'});
            "
        />
    </button>

    <!-- Dropdown panel -->
    {#if isOpen}
        <div
            role="menu"
            class="dropdown-panel absolute top-full right-0 mt-2 w-56 border border-border rounded-[var(--radius)] overflow-hidden"
            transition:fly={{ y: -8, duration: 150, easing: cubicOut }}
        >
            <!-- User info header -->
            <div class="flex items-center gap-3 px-4 py-3 border-b border-border">
                <AvatarIdenticon email={user?.email ?? ''} size={32} />
                <div class="flex flex-col min-w-0">
                    <span class="text-sm font-semibold truncate" style="color: oklch(var(--foreground));">
                        {user?.email?.split('@')[0] ?? 'User'}
                    </span>
                    <span class="text-xs truncate" style="color: oklch(var(--muted-foreground));">
                        {user?.email ?? ''}
                    </span>
                </div>
            </div>

            <!-- Nav links -->
            <div class="p-1">
                <a
                    href="/"
                    onclick={close}
                    role="menuitem"
                    class="menu-item flex items-center gap-3 px-3 py-2 rounded-md text-sm w-full"
                >
                    <Home size={14} class="menu-icon" />
                    {t('userMenu.homepage')}
                </a>
                <a
                    href="/private/settings"
                    onclick={close}
                    role="menuitem"
                    class="menu-item flex items-center gap-3 px-3 py-2 rounded-md text-sm w-full"
                >
                    <Settings size={14} class="menu-icon" />
                    {t('nav.settings')}
                </a>
            </div>

            <!-- Sign out -->
            <div class="border-t border-border p-1">
                <form method="POST" action="/auth/signout">
                    <button
                        type="submit"
                        role="menuitem"
                        class="menu-item danger flex items-center gap-3 px-3 py-2 rounded-md text-sm w-full text-left"
                    >
                        <LogOut size={14} />
                        {t('userMenu.signOut')}
                    </button>
                </form>
            </div>
        </div>
    {/if}
</div>

<style>
    .avatar-btn {
        outline: none;
        background: none;
        border: none;
        padding: 2px;
    }

    .avatar-btn:focus-visible {
        outline: 2px solid oklch(var(--brand));
        outline-offset: 2px;
        border-radius: 9999px;
    }

    .dropdown-panel {
        background-color: oklch(var(--card));
        box-shadow: var(--shadow-lg);
        z-index: var(--z-dropdown);
    }

    .menu-item {
        color: oklch(var(--foreground));
        transition: background-color var(--duration-base) var(--ease-standard);
        cursor: pointer;
        background: none;
        border: none;
        text-decoration: none;
        display: flex;
    }

    .menu-item :global(.menu-icon) {
        color: oklch(var(--muted-foreground));
    }

    .menu-item:hover {
        background-color: oklch(var(--surface-hover));
    }

    .menu-item.danger {
        color: oklch(var(--danger));
    }

    .menu-item.danger:hover {
        background-color: oklch(var(--danger) / 0.08);
    }
</style>
