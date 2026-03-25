<script lang="ts">
    import Icon from '@iconify/svelte';
    import { SOLAR_ICONS } from '$lib/icons/solarIcons';
    import { iconStyle } from '$lib/stores/iconStyle';

    let {
        selectedIcon = '',
        color = 'oklch(0.65 0.15 200)',
        excludeEl = undefined,
        onIconSelect
    }: {
        selectedIcon?: string;
        color?: string;
        excludeEl?: HTMLElement;
        onIconSelect: (icon: string) => void;
    } = $props();

    let query = $state('');
    let isOpen = $state(false);
    let containerEl: HTMLElement;

    const filtered = $derived(
        query.trim().length === 0
            ? SOLAR_ICONS
            : SOLAR_ICONS.filter(icon =>
                icon.label.toLowerCase().includes(query.toLowerCase()) ||
                icon.tags.some(t => t.includes(query.toLowerCase()))
            )
    );

    // Resolve to a displayable full icon name using the current style
    const selectedFull = $derived(selectedIcon ? `${selectedIcon}-${$iconStyle}` : '');

    function select(baseId: string) {
        onIconSelect(baseId);  // always emit the base name (no style suffix)
        query = '';
    }

    function handleKeydown(e: KeyboardEvent) {
        if (e.key === 'Escape') {
            isOpen = false;
            query = '';
        }
    }

    function handlePointerDown(e: PointerEvent) {
        if (!isOpen) return;
        const target = e.target as Node;
        if (containerEl?.contains(target)) return;
        if (excludeEl?.contains(target)) return;
        isOpen = false;
        query = '';
    }
</script>

<svelte:window onkeydown={handleKeydown} onpointerdown={handlePointerDown} />

<div class="icon-picker relative flex-shrink-0" bind:this={containerEl}>
    <!-- Trigger: combined color + icon preview -->
    <button
        type="button"
        onclick={() => (isOpen = !isOpen)}
        class="flex items-center justify-center size-10 rounded-xl transition-colors duration-150"
        style="
            background: color-mix(in oklch, {color} 18%, transparent);
            color: {color};
            border: 1.5px solid color-mix(in oklch, {color} 40%, transparent);
        "
        aria-label="Pick icon"
        aria-expanded={isOpen}
        title="Click to change icon"
    >
        {#if selectedFull}
            <Icon icon={selectedFull} width={22} height={22} />
        {:else}
            <span class="text-sm font-semibold" style="color: {color}; opacity: 0.6;">?</span>
        {/if}
    </button>

    {#if isOpen}
        <!-- Dropdown panel -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
            class="absolute z-50 bottom-full left-0 mb-1.5 w-80 rounded-xl border overflow-hidden"
            style="background: oklch(var(--card)); border-color: oklch(var(--border)); box-shadow: 0 12px 36px oklch(0 0 0 / 0.15), 0 2px 8px oklch(0 0 0 / 0.08);"
        >
            <!-- Search -->
            <div class="p-2.5 border-b" style="border-color: oklch(var(--border));">
                <input
                    type="text"
                    placeholder="Search icons…"
                    bind:value={query}
                    autofocus
                    class="w-full px-3 py-1.5 rounded-lg text-sm outline-none border"
                    style="background: oklch(var(--surface-hover)); border-color: oklch(var(--border)); color: oklch(var(--foreground));"
                />
            </div>

            <!-- Icon grid: 5 columns, bigger icons -->
            <div class="grid grid-cols-5 gap-1 p-2.5 overflow-y-auto max-h-72">
                {#each filtered as entry (entry.id)}
                    {@const fullId = `${entry.id}-${$iconStyle}`}
                    {@const isSelected = selectedIcon === entry.id}
                    <button
                        type="button"
                        onclick={() => select(entry.id)}
                        title={entry.label}
                        class="flex items-center justify-center rounded-xl transition-colors duration-100"
                        style="
                            padding: 10px;
                            color: {color};
                            background: {isSelected
                                ? `color-mix(in oklch, ${color} 20%, transparent)`
                                : 'transparent'};
                            outline: {isSelected
                                ? `2px solid ${color}`
                                : 'none'};
                            outline-offset: -2px;
                        "
                        onmouseenter={(e) => {
                            if (!isSelected) {
                                (e.currentTarget as HTMLButtonElement).style.background =
                                    `color-mix(in oklch, ${color} 10%, transparent)`;
                            }
                        }}
                        onmouseleave={(e) => {
                            if (!isSelected) {
                                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                            }
                        }}
                    >
                        <Icon icon={fullId} width={26} height={26} />
                    </button>
                {/each}

                {#if filtered.length === 0}
                    <p class="col-span-5 text-center text-xs py-4" style="color: oklch(var(--muted-foreground));">
                        No icons found
                    </p>
                {/if}
            </div>
        </div>

    {/if}
</div>
