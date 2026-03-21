<script lang="ts">
    import { localeStore } from '$lib/stores/locale.svelte';
    import { LOCALES, languageMetaMap } from '$lib/i18n/index';
    import type { Locale } from '$lib/i18n/types';

    let open = $state(false);
    let buttonEl: HTMLButtonElement;

    const currentMeta = $derived(languageMetaMap[localeStore.current]);

    function select(locale: Locale) {
        localeStore.set(locale);
        open = false;
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') open = false;
    }

    function handleClickOutside(e: MouseEvent) {
        if (open && buttonEl && !buttonEl.closest('.lang-selector-root')?.contains(e.target as Node)) {
            open = false;
        }
    }
</script>

<svelte:window onkeydown={handleKeydown} onclick={handleClickOutside} />

<div class="lang-selector-root relative">
    <button
        bind:this={buttonEl}
        class="btn-icon relative flex items-center gap-1.5"
        onclick={(e) => { e.stopPropagation(); open = !open; }}
        aria-label="Select language"
        aria-expanded={open}
        aria-haspopup="listbox"
    >
        <img
            src="https://flagcdn.com/w160/{currentMeta.flagCode}.png"
            alt={currentMeta.name}
            class="w-5 h-auto rounded-sm flex-shrink-0"
            style="aspect-ratio: 4/3; object-fit: cover;"
        />
        <svg
            class="size-3 flex-shrink-0 transition-transform duration-200 {open ? 'rotate-180' : ''}"
            viewBox="0 0 12 12"
            fill="none"
            style="color: oklch(var(--muted-foreground));"
        >
            <path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
    </button>

    {#if open}
        <div
            role="listbox"
            aria-label="Language"
            class="absolute right-0 top-full mt-2 w-44 rounded-xl border p-1 z-50 shadow-lg"
            style="
                background-color: oklch(var(--card));
                border-color: oklch(var(--border));
                box-shadow: 0 8px 24px oklch(var(--foreground) / 0.08), 0 2px 8px oklch(var(--foreground) / 0.04);
            "
        >
            {#each LOCALES as locale}
                {@const meta = languageMetaMap[locale]}
                {@const isActive = localeStore.current === locale}
                <button
                    role="option"
                    aria-selected={isActive}
                    onclick={() => select(locale)}
                    class="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-lg text-left text-sm transition-colors duration-150 cursor-pointer"
                    style="
                        background-color: {isActive ? 'oklch(var(--brand) / 0.08)' : 'transparent'};
                        color: {isActive ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'};
                    "
                    onmouseenter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
                    onmouseleave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
                >
                    <img
                        src="https://flagcdn.com/w160/{meta.flagCode}.png"
                        alt={meta.name}
                        class="w-5 h-auto rounded-sm flex-shrink-0"
                        style="aspect-ratio: 4/3; object-fit: cover;"
                    />
                    <span class="flex-1 font-medium">{meta.nativeName}</span>
                    {#if isActive}
                        <span
                            class="size-4 rounded-full flex-shrink-0 flex items-center justify-center"
                            style="background-color: oklch(var(--brand));"
                        >
                            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                                <path d="M1 3L3 5L7 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </span>
                    {/if}
                </button>
            {/each}
        </div>
    {/if}
</div>
