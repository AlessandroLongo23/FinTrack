<script lang="ts">
    import { categories } from '$lib/stores/categories';
    import { buildCategoryTree } from '$lib/stores/categories';
    import { transactions } from '$lib/stores/transactions';
    import { addCategory, editCategory, deleteCategory, applyDefaultIdentities, reorderCategories } from '$lib/utils/categories.svelte';
    import { activeAccount } from '$lib/stores/accounts';
    import { supabase } from '$lib/supabase';
    import { notificationPopup } from '$lib/stores/notificationPopup';
    import Modal from '$lib/components/Modal.svelte';
    import HuePicker from '$lib/components/HuePicker.svelte';
    import IconPicker from '$lib/components/IconPicker.svelte';
    import SolarIcon from '$lib/components/SolarIcon.svelte';
    import { normalizeColor, extractHueFromOklch } from '$lib/utils/color';
    import { getDefaultIdentity } from '$lib/icons/solarIcons';
    import { dndzone } from 'svelte-dnd-action';
    import { Plus, Trash2, Check, X, AlertTriangle, Pencil, ChevronDown, GripVertical } from 'lucide-svelte';
    import type { Category, CategoryWithChildren } from '$lib/types';
    import { t } from '$lib/i18n';

    let { isOpen, onClose }: { isOpen: boolean; onClose: () => void } = $props();

    // ── Tree ─────────────────────────────────────────────────────────
    const tree = $derived(buildCategoryTree($categories));

    // ── Transaction counts per category (active account only) ─────────
    const txCountById = $derived.by(() => {
        const counts: Record<string, number> = {};
        for (const tx of $transactions) {
            if (tx.category_id) {
                counts[tx.category_id] = (counts[tx.category_id] ?? 0) + 1;
            }
        }
        return counts;
    });

    // ── Panel state ───────────────────────────────────────────────────
    type PanelMode = 'editParent' | 'addParent' | 'editChild' | 'addChild' | 'deleteConfirm' | null;
    let panelMode = $state<PanelMode>(null);
    let draft = $state<Partial<Category>>({});
    let huePickerEl: HTMLElement = $state(undefined as unknown as HTMLElement);
    let addChildParentId = $state<string | null>(null);
    let confirmDeleteId = $state<string | null>(null);

    const confirmTarget = $derived(
        confirmDeleteId ? ($categories.find(c => c.id === confirmDeleteId) ?? null) : null
    );
    const confirmTargetChildCount = $derived(
        confirmDeleteId ? (tree.find(c => c.id === confirmDeleteId)?.children.length ?? 0) : 0
    );
    const addChildParentName = $derived(
        addChildParentId ? (tree.find(c => c.id === addChildParentId)?.name ?? '') : ''
    );
    const panelOpen = $derived(panelMode !== null);

    // ── Move / uniqueness ────────────────────────────────────────────
    const topLevelParents = $derived($categories.filter(c => !c.parent_id));

    const siblingConflict = $derived.by(() => {
        if (panelMode !== 'addChild' && panelMode !== 'editChild') return null;
        const name = draft.name?.trim().toLowerCase();
        const parentId = draft.parent_id;
        if (!name || !parentId) return null;
        const collision = $categories.find(c =>
            c.parent_id === parentId &&
            c.id !== draft.id &&
            c.name.trim().toLowerCase() === name
        );
        if (!collision) return null;
        const parent = $categories.find(c => c.id === parentId);
        return { name: draft.name!.trim(), parentName: parent?.name ?? '' };
    });

    const hasDuplicates = $derived.by(() => {
        const names = tree.map(c => c.name.trim().toLowerCase());
        return new Set(names).size < names.length;
    });

    $effect(() => { if (isOpen) applyDefaultIdentities(); });

    // ── Collapse ──────────────────────────────────────────────────────
    let collapsedIds = $state(new Set<string>());
    function toggleCollapse(id: string, e: MouseEvent) {
        e.stopPropagation();
        collapsedIds = new Set(
            collapsedIds.has(id)
                ? [...collapsedIds].filter(x => x !== id)
                : [...collapsedIds, id]
        );
    }

    // ── DnD — parents ─────────────────────────────────────────────────
    let parentItems = $state<CategoryWithChildren[]>([]);
    $effect(() => { parentItems = tree.map(c => ({ ...c })); });

    function handleParentConsider(e: CustomEvent<{ items: CategoryWithChildren[] }>) {
        parentItems = e.detail.items;
    }
    function handleParentFinalize(e: CustomEvent<{ items: CategoryWithChildren[] }>) {
        parentItems = e.detail.items;
        reorderCategories(parentItems);
    }

    // ── DnD — children (per parent) ───────────────────────────────────
    let childrenItems = $state<Record<string, Category[]>>({});
    $effect(() => {
        const rec: Record<string, Category[]> = {};
        for (const cat of tree) rec[cat.id] = cat.children.map(c => ({ ...c }));
        childrenItems = rec;
    });

    function handleChildConsider(parentId: string, e: CustomEvent<{ items: Category[] }>) {
        childrenItems = { ...childrenItems, [parentId]: e.detail.items };
    }
    function handleChildFinalize(parentId: string, e: CustomEvent<{ items: Category[] }>) {
        childrenItems = { ...childrenItems, [parentId]: e.detail.items };
        reorderCategories(e.detail.items);
    }

    // ── Actions ───────────────────────────────────────────────────────
    function openAddParent() {
        const { icon, color } = getDefaultIdentity('');
        draft = { name: '', icon, hex_color: color, parent_id: null };
        panelMode = 'addParent';
        confirmDeleteId = null;
        addChildParentId = null;
    }

    function openAddChild(parentId: string) {
        addChildParentId = parentId;
        const { icon, color } = getDefaultIdentity('');
        draft = { name: '', icon, hex_color: color, parent_id: parentId };
        panelMode = 'addChild';
        confirmDeleteId = null;
    }

    function openEditParent(cat: Category, e: MouseEvent) {
        e.stopPropagation();
        draft = { ...cat };
        panelMode = 'editParent';
        confirmDeleteId = null;
        addChildParentId = null;
    }

    function openEditChild(cat: Category, e: MouseEvent) {
        e.stopPropagation();
        draft = { ...cat };
        panelMode = 'editChild';
        confirmDeleteId = null;
        addChildParentId = null;
    }

    function openDeleteConfirm(id: string, e?: MouseEvent) {
        e?.stopPropagation();
        confirmDeleteId = id;
        panelMode = 'deleteConfirm';
        draft = {};
        addChildParentId = null;
    }

    function closePanel() {
        panelMode = null;
        draft = {};
        confirmDeleteId = null;
        addChildParentId = null;
    }

    async function saveForm() {
        if (!draft.name?.trim()) return;
        if (siblingConflict) return;
        if (panelMode === 'addParent' || panelMode === 'addChild') {
            const user = $activeAccount?.user_id;
            if (!user) return;
            await addCategory(draft, { id: user } as any);
        } else {
            if (!draft.id) return;
            await editCategory(draft as Category);
        }
        closePanel();
    }

    async function confirmDelete() {
        if (!confirmTarget) return;
        await deleteCategory(confirmTarget);
        closePanel();
    }

    async function removeDuplicates() {
        if (!supabase) return;
        let cats: Category[] = [];
        const unsub = categories.subscribe(v => { cats = v; });
        unsub();

        const parents = cats.filter(c => !c.parent_id);
        const groups = new Map<string, Category[]>();
        for (const cat of parents) {
            const key = cat.name.trim().toLowerCase();
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(cat);
        }

        let removed = 0;
        for (const [, group] of groups) {
            if (group.length <= 1) continue;
            const sorted = group
                .map(cat => ({ cat, kids: cats.filter(c => c.parent_id === cat.id).length }))
                .sort((a, b) => b.kids - a.kids);
            const keeper = sorted[0].cat;
            for (const { cat: dup } of sorted.slice(1)) {
                await supabase.from('categories').update({ parent_id: keeper.id }).eq('parent_id', dup.id);
                await supabase.from('categories').delete().eq('id', dup.id);
                removed++;
            }
        }

        categories.refresh();
        if (removed > 0) notificationPopup.success(`Removed ${removed} duplicate${removed > 1 ? 's' : ''}`);
    }

    function onColorChange(color: string) { draft = { ...draft, hex_color: color }; }
    function onIconSelect(icon: string) { draft = { ...draft, icon }; }
</script>

<Modal {isOpen} {onClose} title={t('categories.manageCategories')}>
    <div
        class="w-full max-w-lg rounded-xl overflow-hidden flex flex-col"
        style="background: oklch(var(--card)); box-shadow: 0 24px 64px oklch(0 0 0 / 0.18); max-height: min(640px, calc(100vh - 4rem));"
    >
        <!-- ── Header ───────────────────────────────────────────────── -->
        <div class="flex items-center justify-between px-5 py-3.5 border-b flex-shrink-0" style="border-color: oklch(var(--border));">
            <h2 class="text-sm font-semibold" style="color: oklch(var(--foreground));">{t('categories.manageCategories')}</h2>
            <div class="flex items-center gap-2">
                {#if hasDuplicates}
                    <button
                        type="button"
                        onclick={removeDuplicates}
                        class="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium"
                        style="background: color-mix(in oklch, oklch(0.65 0.15 45) 12%, transparent); color: oklch(0.65 0.15 45); border: 1px solid color-mix(in oklch, oklch(0.65 0.15 45) 30%, transparent);"
                    >
                        <AlertTriangle class="size-3" />
                        {t('categories.fixDuplicates')}
                    </button>
                {/if}
                <button
                    type="button"
                    onclick={openAddParent}
                    class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                    style="background: oklch(var(--brand)); color: oklch(var(--brand-foreground));"
                >
                    <Plus class="size-3.5" />
                    {t('categories.addCategory')}
                </button>
                <button
                    type="button"
                    onclick={onClose}
                    class="flex items-center justify-center size-7 rounded-lg"
                    style="color: oklch(var(--muted-foreground));"
                    aria-label={t('common.close')}
                >
                    <X class="size-4" />
                </button>
            </div>
        </div>

        <!-- ── Category list (scrollable) ──────────────────────────── -->
        <div class="flex-1 overflow-y-auto min-h-0">
            {#if tree.length === 0}
                <p class="text-sm text-center py-8" style="color: oklch(var(--muted-foreground));">
                    {t('categories.noCategoriesYet')}
                </p>
            {:else}
                <!-- Parent DnD zone -->
                <div
                    class="py-1.5 px-2"
                    use:dndzone={{ items: parentItems, flipDurationMs: 200, type: 'category-parent' }}
                    onconsider={handleParentConsider}
                    onfinalize={handleParentFinalize}
                    aria-label="Reorder categories"
                >
                    {#each parentItems as cat (cat.id)}
                        {@const catColor = normalizeColor(cat.hex_color)}
                        {@const isActive = (panelMode === 'editParent' || panelMode === 'deleteConfirm') && (draft.id === cat.id || confirmDeleteId === cat.id)}
                        {@const isCollapsed = collapsedIds.has(cat.id)}
                        {@const hasChildren = (cat.children?.length ?? 0) > 0}

                        <div class="mb-0.5">
                            <!-- Parent row -->
                            <!-- svelte-ignore a11y_no_static_element_interactions -->
                            <div
                                class="group flex items-center gap-2 px-2 py-2.5 rounded-lg transition-colors duration-100"
                                style="background: {isActive ? `color-mix(in oklch, ${catColor} 8%, oklch(var(--surface-hover)))` : 'transparent'};"
                                onmouseenter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'oklch(var(--surface-hover))'; }}
                                onmouseleave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = isActive ? `color-mix(in oklch, ${catColor} 8%, oklch(var(--surface-hover)))` : 'transparent'; }}
                            >
                                <!-- Drag handle -->
                                <div class="flex-shrink-0 opacity-0 group-hover:opacity-40 transition-opacity duration-100 cursor-grab active:cursor-grabbing" style="color: oklch(var(--muted-foreground));">
                                    <GripVertical class="size-3.5" />
                                </div>

                                <!-- Color accent bar -->
                                <div class="w-0.5 h-7 rounded-full flex-shrink-0 opacity-50" style="background: {catColor};"></div>

                                <!-- Icon -->
                                <div
                                    class="size-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                    style="background: color-mix(in oklch, {catColor} 15%, transparent); color: {catColor};"
                                >
                                    {#if cat.icon}
                                        <SolarIcon name={cat.icon} size={18} />
                                    {:else}
                                        <div class="size-2 rounded-full" style="background: {catColor};"></div>
                                    {/if}
                                </div>

                                <!-- Name + child count + tx count -->
                                <div class="flex-1 min-w-0 flex items-center gap-2">
                                    <span class="text-sm font-medium truncate" style="color: oklch(var(--foreground));">{cat.name}</span>
                                    {#if hasChildren}
                                        <span
                                            class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0"
                                            style="background: color-mix(in oklch, {catColor} 12%, transparent); color: {catColor};"
                                        >{cat.children.length}</span>
                                    {/if}
                                    {#if txCountById[cat.id] > 0}
                                        <span
                                            class="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                                            style="background: oklch(var(--surface-hover)); color: oklch(var(--muted-foreground));"
                                            title="Transactions"
                                        >{txCountById[cat.id]} tx</span>
                                    {/if}
                                </div>

                                <!-- Collapse toggle (only if has children) -->
                                {#if hasChildren}
                                    <button
                                        type="button"
                                        onclick={(e) => toggleCollapse(cat.id, e)}
                                        class="flex items-center justify-center size-6 rounded-md flex-shrink-0 transition-colors duration-100"
                                        style="color: oklch(var(--muted-foreground));"
                                        aria-label={isCollapsed ? 'Expand' : 'Collapse'}
                                    >
                                        <div
                                            class="transition-transform duration-200"
                                            style="transform: rotate({isCollapsed ? '-90deg' : '0deg'});"
                                        >
                                            <ChevronDown class="size-3.5" />
                                        </div>
                                    </button>
                                {/if}

                                <!-- Hover actions -->
                                <div class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-100 flex-shrink-0">
                                    <button
                                        type="button"
                                        onclick={() => openAddChild(cat.id)}
                                        class="flex items-center justify-center size-6 rounded-md transition-colors duration-100"
                                        style="color: oklch(var(--muted-foreground));"
                                        title={t('categories.addSubcategory')}
                                        onmouseenter={(e) => (e.currentTarget as HTMLButtonElement).style.color = catColor}
                                        onmouseleave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--muted-foreground))'}
                                    ><Plus class="size-3.5" /></button>
                                    <button
                                        type="button"
                                        onclick={(e) => openEditParent(cat, e)}
                                        class="flex items-center justify-center size-6 rounded-md transition-colors duration-100"
                                        style="color: oklch(var(--muted-foreground));"
                                        aria-label="{t('common.edit')} {cat.name}"
                                        onmouseenter={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--foreground))'}
                                        onmouseleave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--muted-foreground))'}
                                    ><Pencil class="size-3.5" /></button>
                                    <button
                                        type="button"
                                        onclick={(e) => openDeleteConfirm(cat.id, e)}
                                        class="flex items-center justify-center size-6 rounded-md transition-colors duration-100"
                                        style="color: oklch(var(--muted-foreground));"
                                        aria-label="{t('common.delete')} {cat.name}"
                                        onmouseenter={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(0.6 0.15 25)'}
                                        onmouseleave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--muted-foreground))'}
                                    ><Trash2 class="size-3.5" /></button>
                                </div>
                            </div>

                            <!-- Children DnD zone -->
                            {#if hasChildren && !isCollapsed}
                                <div
                                    use:dndzone={{ items: childrenItems[cat.id] ?? [], flipDurationMs: 150, type: `category-children-${cat.id}` }}
                                    onconsider={(e) => handleChildConsider(cat.id, e)}
                                    onfinalize={(e) => handleChildFinalize(cat.id, e)}
                                    aria-label="Reorder subcategories"
                                >
                                    {#each (childrenItems[cat.id] ?? []) as child (child.id)}
                                        {@const childColor = normalizeColor(child.hex_color)}
                                        {@const isChildActive = (panelMode === 'editChild' && draft.id === child.id) || confirmDeleteId === child.id}

                                        <!-- svelte-ignore a11y_no_static_element_interactions -->
                                        <div
                                            class="group flex items-center gap-2 pl-7 pr-2 py-2 rounded-lg transition-colors duration-100"
                                            style="background: {isChildActive ? `color-mix(in oklch, ${childColor} 8%, oklch(var(--surface-hover)))` : 'transparent'};"
                                            onmouseenter={(e) => { if (!isChildActive) (e.currentTarget as HTMLElement).style.background = 'oklch(var(--surface-hover))'; }}
                                            onmouseleave={(e) => { if (!isChildActive) (e.currentTarget as HTMLElement).style.background = isChildActive ? `color-mix(in oklch, ${childColor} 8%, oklch(var(--surface-hover)))` : 'transparent'; }}
                                        >
                                            <!-- Drag handle -->
                                            <div class="flex-shrink-0 opacity-0 group-hover:opacity-40 transition-opacity duration-100 cursor-grab active:cursor-grabbing" style="color: oklch(var(--muted-foreground));">
                                                <GripVertical class="size-3" />
                                            </div>

                                            <!-- Indent connector -->
                                            <div class="w-0.5 h-5 rounded-full flex-shrink-0 opacity-20" style="background: {catColor};"></div>

                                            <!-- Icon (smaller) -->
                                            <div
                                                class="size-6 rounded-md flex items-center justify-center flex-shrink-0"
                                                style="background: color-mix(in oklch, {childColor} 12%, transparent); color: {childColor};"
                                            >
                                                {#if child.icon}
                                                    <SolarIcon name={child.icon} size={13} />
                                                {:else}
                                                    <div class="size-1.5 rounded-full" style="background: {childColor};"></div>
                                                {/if}
                                            </div>

                                            <div class="flex-1 min-w-0 flex items-center gap-2">
                                                <span class="text-sm truncate" style="color: oklch(var(--muted-foreground));">{child.name}</span>
                                                {#if txCountById[child.id] > 0}
                                                    <span
                                                        class="text-[10px] px-1.5 py-0.5 rounded-full flex-shrink-0"
                                                        style="background: oklch(var(--surface-hover)); color: oklch(var(--muted-foreground));"
                                                        title="Transactions"
                                                    >{txCountById[child.id]} tx</span>
                                                {/if}
                                            </div>

                                            <!-- Hover actions -->
                                            <div class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-100 flex-shrink-0">
                                                <button
                                                    type="button"
                                                    onclick={(e) => openEditChild(child, e)}
                                                    class="flex items-center justify-center size-6 rounded-md transition-colors duration-100"
                                                    style="color: oklch(var(--muted-foreground));"
                                                    aria-label="{t('common.edit')} {child.name}"
                                                    onmouseenter={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--foreground))'}
                                                    onmouseleave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--muted-foreground))'}
                                                ><Pencil class="size-3" /></button>
                                                <button
                                                    type="button"
                                                    onclick={() => openDeleteConfirm(child.id)}
                                                    class="flex items-center justify-center size-6 rounded-md transition-colors duration-100"
                                                    style="color: oklch(var(--muted-foreground));"
                                                    aria-label="{t('common.delete')} {child.name}"
                                                    onmouseenter={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(0.6 0.15 25)'}
                                                    onmouseleave={(e) => (e.currentTarget as HTMLButtonElement).style.color = 'oklch(var(--muted-foreground))'}
                                                ><Trash2 class="size-3" /></button>
                                            </div>
                                        </div>
                                    {/each}
                                </div>
                            {/if}
                        </div>
                    {/each}
                </div>
            {/if}
        </div>

        <!-- ── Bottom panel: Edit / Add / Delete confirm ────────────── -->
        {#if panelOpen}
            <div
                class="border-t flex-shrink-0 px-4 py-4"
                style="border-color: oklch(var(--border)); background: oklch(var(--surface-hover));"
            >
                {#if panelMode === 'deleteConfirm' && confirmTarget}
                    <div class="flex items-center gap-3">
                        <div
                            class="size-8 rounded-lg flex items-center justify-center flex-shrink-0"
                            style="background: color-mix(in oklch, oklch(0.65 0.15 25) 12%, transparent); color: oklch(0.65 0.15 25);"
                        >
                            <AlertTriangle class="size-4" />
                        </div>
                        <div class="flex-1 min-w-0">
                            <p class="text-sm font-medium" style="color: oklch(var(--foreground));">
                                {t('categories.deleteCategory')} <strong>{confirmTarget.name}</strong>?
                            </p>
                            {#if confirmTargetChildCount > 0}
                                <p class="text-xs mt-0.5" style="color: oklch(var(--muted-foreground));">
                                    {t('categories.deleteCategoryWithChildren')}
                                </p>
                            {/if}
                        </div>
                        <button
                            type="button"
                            onclick={confirmDelete}
                            class="px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0"
                            style="background: oklch(0.65 0.15 25); color: white;"
                        >{t('common.delete')}</button>
                        <button
                            type="button"
                            onclick={closePanel}
                            class="px-3 py-1.5 rounded-lg text-xs font-medium flex-shrink-0"
                            style="background: oklch(var(--card)); color: oklch(var(--foreground));"
                        >{t('common.cancel')}</button>
                    </div>

                {:else if panelMode !== null}
                    <p class="text-[10px] font-bold uppercase tracking-widest mb-3" style="color: oklch(var(--muted-foreground));">
                        {#if panelMode === 'addParent'}{t('categories.addCategory')}
                        {:else if panelMode === 'addChild'}{t('categories.newSubcategory')} · {addChildParentName}
                        {:else}{t('categories.editing')} · {draft.name ?? ''}
                        {/if}
                    </p>

                    <div class="flex items-center gap-2.5 mb-3">
                        <IconPicker
                            selectedIcon={draft.icon ?? ''}
                            color={normalizeColor(draft.hex_color)}
                            excludeEl={huePickerEl}
                            onIconSelect={onIconSelect}
                        />
                        <input
                            type="text"
                            placeholder={panelMode === 'addChild' ? t('categories.subcategoryName') : t('categories.categoryName')}
                            bind:value={draft.name}
                            class="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
                            style="background: oklch(var(--card)); border-color: oklch(var(--border)); color: oklch(var(--foreground));"
                            autofocus
                        />
                        <button
                            type="button"
                            onclick={saveForm}
                            disabled={!!siblingConflict}
                            class="flex items-center justify-center size-8 rounded-lg flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                            style="background: oklch(var(--brand)); color: oklch(var(--brand-foreground));"
                            aria-label={t('common.save')}
                        ><Check class="size-4" /></button>
                        <button
                            type="button"
                            onclick={closePanel}
                            class="flex items-center justify-center size-8 rounded-lg flex-shrink-0"
                            style="color: oklch(var(--muted-foreground));"
                            aria-label={t('common.cancel')}
                        ><X class="size-4" /></button>
                    </div>

                    {#if panelMode === 'editChild'}
                        <div class="mb-3">
                            <label for="category-parent-select" class="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style="color: oklch(var(--muted-foreground));">
                                {t('categories.parent')}
                            </label>
                            <select
                                id="category-parent-select"
                                bind:value={draft.parent_id}
                                class="w-full px-3 py-2 rounded-lg text-sm border outline-none cursor-pointer"
                                style="background: oklch(var(--card)); border-color: oklch(var(--border)); color: oklch(var(--foreground));"
                            >
                                {#each topLevelParents as p (p.id)}
                                    <option value={p.id}>{p.name}</option>
                                {/each}
                            </select>
                        </div>
                    {/if}

                    {#if siblingConflict}
                        <p class="text-xs mb-3" style="color: oklch(0.6 0.18 25);">
                            {t('categories.duplicateSubcategory')
                                .replace('{name}', siblingConflict.name)
                                .replace('{parent}', siblingConflict.parentName)}
                        </p>
                    {/if}

                    <div bind:this={huePickerEl}>
                        <HuePicker
                            hue={extractHueFromOklch(draft.hex_color ?? 'oklch(0.65 0.15 0)')}
                            onHueChange={onColorChange}
                        />
                    </div>
                {/if}
            </div>
        {/if}

    </div>
</Modal>
