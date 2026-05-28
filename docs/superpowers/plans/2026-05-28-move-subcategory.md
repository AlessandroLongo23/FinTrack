# Move Subcategory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let users move a subcategory to a different parent in the Category Management modal, with sibling-name uniqueness enforced (case-insensitive, trimmed) under each parent.

**Architecture:** Single-file UI change to `CategoryManager.svelte`. Add a `<select>` for `parent_id` in the bottom edit panel (visible only in `editChild` mode), plus a `$derived` `siblingConflict` that disables the save button and shows an inline warning. Re-parenting persists via the existing `editCategory(draft)` call. Transactions need no updates because they reference the subcategory's `id`, which is stable. Two new i18n keys (`categories.parent`, `categories.duplicateSubcategory`).

**Tech Stack:** SvelteKit 2 + Svelte 5 runes, Tailwind CSS, Lucide Svelte icons, custom i18n in `src/lib/i18n/`. No test framework in this project — verification is `npm run check` (svelte-check) + manual browser testing per CLAUDE.md.

**Spec:** [docs/superpowers/specs/2026-05-28-move-subcategory-design.md](../specs/2026-05-28-move-subcategory-design.md)

---

## File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `src/lib/i18n/types.ts` | Modify | Add `parent` and `duplicateSubcategory` keys to the `categories` group of the `Translations` interface |
| `src/lib/i18n/en.ts` | Modify | English strings |
| `src/lib/i18n/it.ts` | Modify | Italian strings |
| `src/lib/i18n/da.ts` | Modify | Danish strings |
| `src/lib/i18n/fr.ts` | Modify | French strings |
| `src/lib/i18n/es.ts` | Modify | Spanish strings |
| `src/lib/components/widgets/CategoryManager.svelte` | Modify | Add dropdown, conflict derivation, disabled save state, warning text |

---

### Task 1: Add i18n keys

**Files:**
- Modify: `src/lib/i18n/types.ts:228` (insert after `subcategoryName: string;`)
- Modify: `src/lib/i18n/en.ts:210` (insert after `subcategoryName: 'Subcategory name',`)
- Modify: `src/lib/i18n/it.ts:210` (insert after `subcategoryName:`)
- Modify: `src/lib/i18n/da.ts:210` (insert after `subcategoryName:`)
- Modify: `src/lib/i18n/fr.ts:210` (insert after `subcategoryName:`)
- Modify: `src/lib/i18n/es.ts:210` (insert after `subcategoryName:`)

The duplicate-subcategory message takes two placeholders: `{name}` (the subcategory name) and `{parent}` (the target parent's name). The locale files store it as a plain string with literal `{name}` / `{parent}` markers; CategoryManager will substitute them via a simple `.replace()` call (no central i18n interpolation helper exists in this codebase — locales are just nested string objects).

- [ ] **Step 1: Add the two keys to the `categories` group in `src/lib/i18n/types.ts`**

After the existing `subcategoryName: string;` line in the `categories` block (line 227-228), add:

```ts
        parent: string;
        duplicateSubcategory: string;
```

So the block ends:

```ts
        subcategoryName: string;
        parent: string;
        duplicateSubcategory: string;
        spendingTrendChart: string;
    };
```

- [ ] **Step 2: Add the English strings to `src/lib/i18n/en.ts`**

After the existing `subcategoryName: 'Subcategory name',` line, add:

```ts
        parent:              'Parent',
        duplicateSubcategory: 'A subcategory named "{name}" already exists under {parent}.',
```

- [ ] **Step 3: Add the Italian strings to `src/lib/i18n/it.ts`**

After the existing `subcategoryName:` line, add:

```ts
        parent:              'Categoria padre',
        duplicateSubcategory: 'Esiste già una sottocategoria chiamata "{name}" sotto {parent}.',
```

- [ ] **Step 4: Add the Danish strings to `src/lib/i18n/da.ts`**

After the existing `subcategoryName:` line, add:

```ts
        parent:              'Overordnet kategori',
        duplicateSubcategory: 'Der findes allerede en underkategori ved navn "{name}" under {parent}.',
```

- [ ] **Step 5: Add the French strings to `src/lib/i18n/fr.ts`**

After the existing `subcategoryName:` line, add:

```ts
        parent:              'Catégorie parente',
        duplicateSubcategory: 'Une sous-catégorie nommée « {name} » existe déjà sous {parent}.',
```

- [ ] **Step 6: Add the Spanish strings to `src/lib/i18n/es.ts`**

After the existing `subcategoryName:` line, add:

```ts
        parent:              'Categoría principal',
        duplicateSubcategory: 'Ya existe una subcategoría llamada "{name}" en {parent}.',
```

- [ ] **Step 7: Verify types compile**

Run: `npm run check 2>&1 | grep -E "ERROR.*i18n|Property 'parent'|Property 'duplicateSubcategory'"`

Expected: no output (no new errors related to these keys). The 5 pre-existing project errors are unrelated and stay.

---

### Task 2: Add Parent dropdown + sibling-conflict logic in CategoryManager

**Files:**
- Modify: `src/lib/components/widgets/CategoryManager.svelte`

Three additions inside the `<script>` block:

1. A `$derived` list of top-level parents.
2. A `$derived` `siblingConflict` value — either `null` or `{ name, parentName }` describing the collision.
3. Use both in the bottom edit panel template.

Two additions in the template:

1. The `<select>` row (visible only when `panelMode === 'editChild'`).
2. The inline warning text under the name input, and the `disabled` flag on the save button.

- [ ] **Step 1: Add the `topLevelParents` and `siblingConflict` deriveds in the script**

Find the line `const panelOpen = $derived(panelMode !== null);` (around line 53 in the current file). Immediately after it, insert:

```ts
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
```

Notes:
- `draft.id` is `undefined` in `addChild` mode (we're creating a new row), so the `c.id !== draft.id` filter correctly admits all siblings as potential collisions in that mode.
- Top-level uniqueness is intentionally not covered here (per spec — it stays with the "Fix duplicates" button).

- [ ] **Step 2: Render the Parent dropdown row in the edit panel**

Find the existing name-input row inside the `{:else if panelMode !== null}` block — it starts with `<div class="flex items-center gap-2.5 mb-3">` and contains the `IconPicker` + name `<input>` + save/cancel buttons (around lines 490-519).

Immediately AFTER the closing `</div>` of that row (before the `<div bind:this={huePickerEl}>` that wraps `HuePicker`), insert:

```svelte
                    {#if panelMode === 'editChild'}
                        <div class="mb-3">
                            <label class="block text-[10px] font-bold uppercase tracking-widest mb-1.5" style="color: oklch(var(--muted-foreground));">
                                {t('categories.parent')}
                            </label>
                            <select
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
```

- [ ] **Step 3: Disable the save button when there's a conflict**

In the same edit-panel block, find the save button — it's the `<button type="button" onclick={saveForm} ... aria-label={t('common.save')}><Check class="size-4" /></button>` (around line 506-511).

Change it to:

```svelte
                        <button
                            type="button"
                            onclick={saveForm}
                            disabled={!!siblingConflict}
                            class="flex items-center justify-center size-8 rounded-lg flex-shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                            style="background: oklch(var(--brand)); color: oklch(var(--brand-foreground));"
                            aria-label={t('common.save')}
                        ><Check class="size-4" /></button>
```

The two changes are: adding the `disabled={!!siblingConflict}` attribute and the `disabled:opacity-40 disabled:cursor-not-allowed` Tailwind classes.

- [ ] **Step 4: Defense-in-depth — also guard `saveForm()`**

Even with the disabled button, `saveForm()` is the chokepoint. Find the function (around line 149):

```ts
    async function saveForm() {
        if (!draft.name?.trim()) return;
        if (panelMode === 'addParent' || panelMode === 'addChild') {
```

Add the conflict guard immediately after the existing name check:

```ts
    async function saveForm() {
        if (!draft.name?.trim()) return;
        if (siblingConflict) return;
        if (panelMode === 'addParent' || panelMode === 'addChild') {
```

- [ ] **Step 5: Run svelte-check**

Run: `npm run check 2>&1 | tail -20`

Expected: same 5 pre-existing errors as on master baseline. Any new errors mean the additions broke something — fix before continuing.

- [ ] **Step 6: Manual browser verification**

Run dev server (already running, or `npm run dev`), open the Categories page, open the Manage Categories modal.

Verify each path:

1. **Move:** Hover an existing subcategory, click pencil. The bottom panel shows the Parent dropdown pre-set to the current parent. Pick a different parent and click ✓. Subcategory moves under the new parent. Transactions on that subcategory still show with the same icon/name and now aggregate under the new parent in the dashboard PieChart (after data reloads).
2. **Move blocked by conflict:** Create or pick a target parent that already has a child with the same name. Try to move into it. Save button greys out; warning text appears.
3. **Add child blocked by conflict:** Under a parent that already has "Coffee", click "+" to add another child, type "coffee". Save button disables, warning shows.
4. **Rename blocked by conflict:** Under a parent with both "Coffee" and "Tea", edit "Tea" and rename it to "Coffee". Save disables, warning shows.
5. **No false positive:** Open edit on "Coffee", make no changes, click ✓. Saves normally (own row excluded from collision check).
6. **Add parent still works** — no Parent dropdown shows in addParent / editParent modes.

- [ ] **Step 7: Commit**

```bash
git add src/lib/i18n/types.ts src/lib/i18n/en.ts src/lib/i18n/it.ts src/lib/i18n/da.ts src/lib/i18n/fr.ts src/lib/i18n/es.ts src/lib/components/widgets/CategoryManager.svelte
git commit -m "$(cat <<'EOF'
feat: allow moving subcategories between parent categories

Adds a Parent dropdown to the Category Manager modal's edit panel
(editChild mode only) and enforces case-insensitive sibling-name
uniqueness on add / rename / move, with an inline warning and a
disabled save button on conflict. Transactions follow automatically
since they reference the subcategory id.

Co-Authored-By: Claude Opus 4.7 (1M context) <noreply@anthropic.com>
EOF
)"
```

---

## Self-Review

**Spec coverage:**
- Parent dropdown in editChild mode only → Task 2 Step 2 ✓
- Pre-populated with current parent_id → `bind:value={draft.parent_id}` ✓
- Options = top-level categories → `topLevelParents` derived ✓
- No "(no parent)" option → not added ✓
- Sibling uniqueness on save → Task 2 Step 1 (derivation) + Step 3 (button disabled) + Step 4 (saveForm guard) ✓
- Covers move, add child, rename child → derivation checks both `addChild` and `editChild` modes ✓
- Ignores draft.id itself → `c.id !== draft.id` filter ✓
- Top-level uniqueness unchanged → not touched ✓
- Inline warning with name + parent → Task 2 Step 2 + Task 1 strings ✓
- Reactive to typing → all reads happen inside `$derived` ✓
- 5 i18n locales updated → Task 1 Steps 2-6 ✓

**Placeholder scan:** No TBDs, TODOs, or hand-waves. Each step has the exact code.

**Type consistency:** `draft.parent_id` is typed `string | null | undefined` on `Partial<Category>` — the `<select>` `bind:value` and the `siblingConflict` check both treat it as the same field. `topLevelParents` returns `Category[]`. The i18n key paths (`categories.parent`, `categories.duplicateSubcategory`) match between the type interface (Task 1 Step 1) and the call sites (Task 2 Step 2).

**Gap check:** Spec says "Reactive — updates as the user types the name or changes the parent" — covered by `$derived.by`. Spec says "Save button (Check icon) disabled" — covered by Step 3. Spec says "case-insensitive, trimmed" — covered by `.trim().toLowerCase()` in derivation.

No gaps found.
