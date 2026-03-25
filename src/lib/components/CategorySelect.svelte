<script lang="ts">
    import { categories } from '$lib/stores/categories';
    import { activeAccount } from '$lib/stores/accounts';
    import { addCategory } from '$lib/utils/categories.svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import IconPicker from '$lib/components/IconPicker.svelte';
    import HuePicker from '$lib/components/HuePicker.svelte';
    import { normalizeColor, makeOklchColor, extractHueFromOklch } from '$lib/utils/color';
    import { ChevronDown, X, Plus } from 'lucide-svelte';
    import { fade } from 'svelte/transition';
    import { get } from 'svelte/store';
    import type { Category } from '$lib/types';
    import { t } from '$lib/i18n';

    let {
        selectedCategory = $bindable<Category | null>(null),
        selectedSubcategory = $bindable<Category | null>(null),
    }: {
        selectedCategory: Category | null;
        selectedSubcategory: Category | null;
    } = $props();

    // Dropdown visibility
    let showCategoryDropdown   = $state(false);
    let showSubcategoryDropdown = $state(false);

    // DOM refs for click-outside detection
    let catWrapper = $state<HTMLElement | undefined>(undefined);
    let subWrapper = $state<HTMLElement | undefined>(undefined);

    // Search input refs for auto-focus
    let catSearchInput = $state<HTMLInputElement | undefined>(undefined);
    let subSearchInput = $state<HTMLInputElement | undefined>(undefined);

    // Search
    let catQuery = $state('');
    let subQuery = $state('');

    // Create form — category
    let showCreateCat = $state(false);
    let newCatName    = $state('');
    let newCatColor   = $state(makeOklchColor(200));
    let newCatIcon    = $state('');

    // Create form — subcategory
    let showCreateSub = $state(false);
    let newSubName    = $state('');
    let newSubColor   = $state(makeOklchColor(200));
    let newSubIcon    = $state('');

    // Category lists
    let topLevelCategories = $derived($categories.filter(c => !c.parent_id && !c.subcategory_name));
    let subcategoriesForSelected = $derived(
        selectedCategory
            ? $categories.filter(c =>
                c.parent_id === selectedCategory!.id ||
                (!c.parent_id && !!c.subcategory_name && c.name === selectedCategory!.name)
              )
            : []
    );

    // Filtered by search query
    let filteredTopLevel = $derived(
        catQuery.trim()
            ? topLevelCategories.filter(c => c.name.toLowerCase().includes(catQuery.toLowerCase()))
            : topLevelCategories
    );
    let filteredSubs = $derived(
        subQuery.trim()
            ? subcategoriesForSelected.filter(c =>
                (c.subcategory_name || c.name).toLowerCase().includes(subQuery.toLowerCase())
              )
            : subcategoriesForSelected
    );

    // Close on click outside
    $effect(() => {
        if (!showCategoryDropdown) return;
        function onDown(e: PointerEvent) {
            if (catWrapper && !catWrapper.contains(e.target as Node)) closeCatDropdown();
        }
        document.addEventListener('pointerdown', onDown);
        return () => document.removeEventListener('pointerdown', onDown);
    });

    $effect(() => {
        if (!showSubcategoryDropdown) return;
        function onDown(e: PointerEvent) {
            if (subWrapper && !subWrapper.contains(e.target as Node)) closeSubDropdown();
        }
        document.addEventListener('pointerdown', onDown);
        return () => document.removeEventListener('pointerdown', onDown);
    });

    // Auto-focus search inputs when dropdowns open
    $effect(() => {
        if (showCategoryDropdown && !showCreateCat) {
            setTimeout(() => catSearchInput?.focus(), 50);
        }
    });

    $effect(() => {
        if (showSubcategoryDropdown && !showCreateSub) {
            setTimeout(() => subSearchInput?.focus(), 50);
        }
    });

    function closeCatDropdown() {
        showCategoryDropdown = false;
        showCreateCat = false;
        catQuery = '';
    }

    function closeSubDropdown() {
        showSubcategoryDropdown = false;
        showCreateSub = false;
        subQuery = '';
    }

    async function saveCategory() {
        const name = newCatName.trim();
        if (!name || !$activeAccount) return;
        await addCategory(
            { name, hex_color: newCatColor, icon: newCatIcon || null, parent_id: null },
            { id: $activeAccount.user_id } as any
        );
        const cats = get(categories);
        const newCat = cats[cats.length - 1];
        if (newCat?.name === name) { selectedCategory = newCat; selectedSubcategory = null; }
        newCatName = ''; newCatIcon = ''; newCatColor = makeOklchColor(200);
        showCreateCat = false;
        showCategoryDropdown = false;
    }

    async function saveSubcategory() {
        const name = newSubName.trim();
        if (!name || !selectedCategory || !$activeAccount) return;
        await addCategory(
            { name, hex_color: newSubColor, icon: newSubIcon || null, parent_id: selectedCategory.id },
            { id: $activeAccount.user_id } as any
        );
        const cats = get(categories);
        const newSub = cats[cats.length - 1];
        if (newSub?.name === name) selectedSubcategory = newSub;
        newSubName = ''; newSubIcon = ''; newSubColor = makeOklchColor(200);
        showCreateSub = false;
        showSubcategoryDropdown = false;
    }
</script>

<svelte:window onkeydown={(e) => {
    if (e.key === 'Escape') { closeCatDropdown(); closeSubDropdown(); }
}} />

<div class="flex gap-4">

    <!-- ── Category ─────────────────────────────────────── -->
    <div class="form-group flex-1 relative" bind:this={catWrapper}>
        <label class="label-base">{t('transactions.category')}</label>
        <button
            type="button"
            onclick={() => { showCategoryDropdown = !showCategoryDropdown; if (!showCategoryDropdown) closeCatDropdown(); }}
            class="input-base flex items-center gap-2 text-left w-full cursor-pointer"
        >
            {#if selectedCategory}
                {@const c = normalizeColor(selectedCategory.hex_color)}
                <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                    style="background: color-mix(in oklch, {c} 15%, transparent); color: {c};">
                    {#if selectedCategory.icon}
                        <SolarIcon name={selectedCategory.icon} size={14} />
                    {:else}
                        <span class="size-2 rounded-full" style="background: {c};"></span>
                    {/if}
                </span>
                <span class="flex-1 truncate text-sm" style="color: oklch(var(--foreground));">{selectedCategory.name}</span>
            {:else}
                <span class="flex-1 text-sm" style="color: oklch(var(--muted-foreground));">{t('transactions.category')}</span>
            {/if}
            <ChevronDown class="size-4 shrink-0 transition-transform duration-150 {showCategoryDropdown ? 'rotate-180' : ''}"
                style="color: oklch(var(--muted-foreground));" />
        </button>

        {#if showCategoryDropdown}
            <div class="card absolute top-full left-0 right-0 mt-1"
                style="z-index: var(--z-dropdown); box-shadow: var(--shadow-lg);"
                transition:fade={{ duration: 100 }}>

                {#if showCreateCat}
                    <!-- Create category form -->
                    <div class="p-3 flex flex-col gap-3">
                        <p class="text-[10px] font-bold uppercase tracking-widest" style="color: oklch(var(--muted-foreground));">
                            {t('categories.addCategory')}
                        </p>
                        <div class="flex items-center gap-2">
                            <IconPicker
                                selectedIcon={newCatIcon}
                                color={newCatColor}
                                onIconSelect={(icon) => newCatIcon = icon}
                            />
                            <!-- svelte-ignore a11y_autofocus -->
                            <input
                                type="text"
                                bind:value={newCatName}
                                placeholder="Category name"
                                autofocus
                                class="input-base text-sm flex-1"
                                onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); saveCategory(); } }}
                            />
                        </div>
                        <HuePicker
                            hue={extractHueFromOklch(newCatColor)}
                            onHueChange={(color) => newCatColor = color}
                        />
                        <div class="flex justify-end gap-2">
                            <button type="button"
                                onclick={() => { showCreateCat = false; newCatName = ''; newCatIcon = ''; newCatColor = makeOklchColor(200); }}
                                class="btn-ghost text-xs px-3 py-1.5">{t('common.cancel')}</button>
                            <button type="button"
                                onclick={saveCategory}
                                disabled={!newCatName.trim()}
                                class="btn-brand text-xs px-3 py-1.5">{t('common.save')}</button>
                        </div>
                    </div>

                {:else}
                    <!-- Search -->
                    <div class="p-2 border-b" style="border-color: oklch(var(--border));">
                        <input
                            bind:this={catSearchInput}
                            type="text"
                            bind:value={catQuery}
                            placeholder="Search…"
                            class="w-full px-2.5 py-1.5 rounded-md text-sm outline-none"
                            style="background: oklch(var(--surface-hover)); color: oklch(var(--foreground));"
                            onkeydown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const first = filteredTopLevel[0];
                                    if (first) { selectedCategory = first; selectedSubcategory = null; closeCatDropdown(); }
                                }
                            }}
                        />
                    </div>

                    <!-- List -->
                    <div class="max-h-44 overflow-y-auto">
                        <button type="button"
                            onclick={() => { selectedCategory = null; selectedSubcategory = null; closeCatDropdown(); }}
                            class="data-row w-full px-3 py-2 text-left flex items-center gap-2">
                            <span class="size-6 rounded-md flex items-center justify-center shrink-0 border border-dashed"
                                style="border-color: oklch(var(--border)); color: oklch(var(--muted-foreground));">
                                <X class="size-3" />
                            </span>
                            <span class="text-sm italic" style="color: oklch(var(--muted-foreground));">No category</span>
                        </button>
                        {#each filteredTopLevel as cat (cat.id)}
                            {@const c = normalizeColor(cat.hex_color)}
                            <button type="button"
                                onclick={() => { selectedCategory = cat; selectedSubcategory = null; closeCatDropdown(); }}
                                class="data-row w-full px-3 py-2 text-left flex items-center gap-2"
                                style="{selectedCategory?.id === cat.id ? `background: color-mix(in oklch, ${c} 8%, oklch(var(--surface-hover)));` : ''}">
                                <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                                    style="background: color-mix(in oklch, {c} 15%, transparent); color: {c};">
                                    {#if cat.icon}
                                        <SolarIcon name={cat.icon} size={14} />
                                    {:else}
                                        <span class="size-2 rounded-full" style="background: {c};"></span>
                                    {/if}
                                </span>
                                <span class="text-sm" style="color: oklch(var(--foreground));">{cat.name}</span>
                            </button>
                        {/each}
                        {#if filteredTopLevel.length === 0 && catQuery.trim()}
                            <p class="px-3 py-2.5 text-sm italic" style="color: oklch(var(--muted-foreground));">No results</p>
                        {/if}
                    </div>

                    <!-- Create button -->
                    <div class="border-t" style="border-color: oklch(var(--border));">
                        <button type="button"
                            onclick={() => showCreateCat = true}
                            class="data-row w-full px-3 py-2.5 text-left flex items-center gap-2">
                            <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                                style="background: color-mix(in oklch, oklch(var(--brand)) 12%, transparent);">
                                <Plus class="size-3.5" style="color: oklch(var(--brand));" />
                            </span>
                            <span class="text-sm font-medium" style="color: oklch(var(--brand));">{t('categories.addCategory')}</span>
                        </button>
                    </div>
                {/if}
            </div>
        {/if}
    </div>

    <!-- ── Subcategory (only when category has children) ─── -->
    {#if selectedCategory && subcategoriesForSelected.length > 0}
        <div class="form-group flex-1 relative" bind:this={subWrapper} transition:fade={{ duration: 200 }}>
            <label class="label-base">{t('common.subcategory')}</label>
            <button
                type="button"
                onclick={() => { showSubcategoryDropdown = !showSubcategoryDropdown; if (!showSubcategoryDropdown) closeSubDropdown(); }}
                class="input-base flex items-center gap-2 text-left w-full cursor-pointer"
            >
                {#if selectedSubcategory}
                    {@const c = normalizeColor(selectedSubcategory.hex_color)}
                    <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                        style="background: color-mix(in oklch, {c} 15%, transparent); color: {c};">
                        {#if selectedSubcategory.icon}
                            <SolarIcon name={selectedSubcategory.icon} size={14} />
                        {:else}
                            <span class="size-2 rounded-full" style="background: {c};"></span>
                        {/if}
                    </span>
                    <span class="flex-1 truncate text-sm" style="color: oklch(var(--foreground));">{selectedSubcategory.subcategory_name || selectedSubcategory.name}</span>
                {:else}
                    <span class="flex-1 text-sm" style="color: oklch(var(--muted-foreground));">{t('common.subcategory')}</span>
                {/if}
                <ChevronDown class="size-4 shrink-0 transition-transform duration-150 {showSubcategoryDropdown ? 'rotate-180' : ''}"
                    style="color: oklch(var(--muted-foreground));" />
            </button>

            {#if showSubcategoryDropdown}
                <div class="card absolute top-full left-0 right-0 mt-1"
                    style="z-index: var(--z-dropdown); box-shadow: var(--shadow-lg);"
                    transition:fade={{ duration: 100 }}>

                    {#if showCreateSub}
                        <!-- Create subcategory form -->
                        <div class="p-3 flex flex-col gap-3">
                            <p class="text-[10px] font-bold uppercase tracking-widest" style="color: oklch(var(--muted-foreground));">
                                {t('categories.addSubcategory')} · {selectedCategory.name}
                            </p>
                            <div class="flex items-center gap-2">
                                <IconPicker
                                    selectedIcon={newSubIcon}
                                    color={newSubColor}
                                    onIconSelect={(icon) => newSubIcon = icon}
                                />
                                <!-- svelte-ignore a11y_autofocus -->
                                <input
                                    type="text"
                                    bind:value={newSubName}
                                    placeholder="Subcategory name"
                                    autofocus
                                    class="input-base text-sm flex-1"
                                    onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); saveSubcategory(); } }}
                                />
                            </div>
                            <HuePicker
                                hue={extractHueFromOklch(newSubColor)}
                                onHueChange={(color) => newSubColor = color}
                            />
                            <div class="flex justify-end gap-2">
                                <button type="button"
                                    onclick={() => { showCreateSub = false; newSubName = ''; newSubIcon = ''; newSubColor = makeOklchColor(200); }}
                                    class="btn-ghost text-xs px-3 py-1.5">{t('common.cancel')}</button>
                                <button type="button"
                                    onclick={saveSubcategory}
                                    disabled={!newSubName.trim()}
                                    class="btn-brand text-xs px-3 py-1.5">{t('common.save')}</button>
                            </div>
                        </div>

                    {:else}
                        <!-- Search -->
                        <div class="p-2 border-b" style="border-color: oklch(var(--border));">
                            <input
                                bind:this={subSearchInput}
                                type="text"
                                bind:value={subQuery}
                                placeholder="Search…"
                                class="w-full px-2.5 py-1.5 rounded-md text-sm outline-none"
                                style="background: oklch(var(--surface-hover)); color: oklch(var(--foreground));"
                                onkeydown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const first = filteredSubs[0];
                                        if (first) { selectedSubcategory = first; closeSubDropdown(); }
                                    }
                                }}
                            />
                        </div>

                        <!-- List -->
                        <div class="max-h-44 overflow-y-auto">
                            <button type="button"
                                onclick={() => { selectedSubcategory = null; closeSubDropdown(); }}
                                class="data-row w-full px-3 py-2 text-left flex items-center gap-2">
                                <span class="size-6 rounded-md flex items-center justify-center shrink-0 border border-dashed"
                                    style="border-color: oklch(var(--border)); color: oklch(var(--muted-foreground));">
                                    <X class="size-3" />
                                </span>
                                <span class="text-sm italic" style="color: oklch(var(--muted-foreground));">No subcategory</span>
                            </button>
                            {#each filteredSubs as cat (cat.id)}
                                {@const c = normalizeColor(cat.hex_color)}
                                <button type="button"
                                    onclick={() => { selectedSubcategory = cat; closeSubDropdown(); }}
                                    class="data-row w-full px-3 py-2 text-left flex items-center gap-2"
                                    style="{selectedSubcategory?.id === cat.id ? `background: color-mix(in oklch, ${c} 8%, oklch(var(--surface-hover)));` : ''}">
                                    <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                                        style="background: color-mix(in oklch, {c} 15%, transparent); color: {c};">
                                        {#if cat.icon}
                                            <SolarIcon name={cat.icon} size={14} />
                                        {:else}
                                            <span class="size-2 rounded-full" style="background: {c};"></span>
                                        {/if}
                                    </span>
                                    <span class="text-sm" style="color: oklch(var(--foreground));">{cat.subcategory_name || cat.name}</span>
                                </button>
                            {/each}
                            {#if filteredSubs.length === 0 && subQuery.trim()}
                                <p class="px-3 py-2.5 text-sm italic" style="color: oklch(var(--muted-foreground));">No results</p>
                            {/if}
                        </div>

                        <!-- Create button -->
                        <div class="border-t" style="border-color: oklch(var(--border));">
                            <button type="button"
                                onclick={() => showCreateSub = true}
                                class="data-row w-full px-3 py-2.5 text-left flex items-center gap-2">
                                <span class="size-6 rounded-md flex items-center justify-center shrink-0"
                                    style="background: color-mix(in oklch, oklch(var(--brand)) 12%, transparent);">
                                    <Plus class="size-3.5" style="color: oklch(var(--brand));" />
                                </span>
                                <span class="text-sm font-medium" style="color: oklch(var(--brand));">{t('categories.addSubcategory')}</span>
                            </button>
                        </div>
                    {/if}
                </div>
            {/if}
        </div>
    {/if}

</div>
