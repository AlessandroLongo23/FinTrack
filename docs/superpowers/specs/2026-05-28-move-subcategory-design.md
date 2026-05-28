# Move Subcategory Between Parent Categories

**Date:** 2026-05-28
**Status:** Approved (pending spec review)
**Scope:** Single feature in CategoryManager modal.

## Problem

In the Category Management modal, users can edit a subcategory's name, icon, and color, but cannot move it to a different parent category. Example: "Pokémon" currently lives under "Shopping" but the user wants it under "Hobbies".

## Data Model (no change)

Categories use a self-referencing hierarchy via `parent_id`:
- `parent_id IS NULL` → top-level category.
- `parent_id = <uuid>` → subcategory of that parent.

Transactions reference categories via `transactions.category_id`. A transaction on the "Pokémon" subcategory points at Pokémon's id directly — **not** at Shopping. Re-parenting Pokémon by updating `categories.parent_id` therefore automatically re-parents every transaction on it. No transaction-level updates required.

## UX

A **Parent** dropdown is added to the bottom edit panel of `CategoryManager.svelte`, visible only when `panelMode === 'editChild'`.

- Pre-populated with the subcategory's current `parent_id`.
- Options: all top-level categories (`!c.parent_id`).
- No "(no parent)" option — promotion to top-level is out of scope.
- Placement: between the existing name-input row and the `HuePicker`.

The "Add new subcategory" flow (`addChild` mode) already sets parent contextually from the "+" button that triggered it — the dropdown does not appear in that mode.

## Sibling Name Uniqueness

Within a parent, child names must be unique (case-insensitive, trimmed). Enforced at the single `saveForm()` chokepoint, so it covers all three paths:

| Path | What gets validated |
|------|--------------------|
| Move (editChild + parent change) | New parent doesn't already have a sibling with this name. |
| Add child | Chosen parent doesn't already have a sibling with this name. |
| Rename child | Current parent doesn't already have a different sibling with this name. |

The check ignores `draft.id` itself (so a no-op save of "Pokémon" → "Pokémon" under the same parent doesn't self-conflict).

**Top-level uniqueness is unchanged** — still flagged retroactively via the "Fix duplicates" button in the modal header.

### Conflict UX

- `$derived` `siblingConflict` computed from `draft.name`, `draft.parent_id`, and `$categories`.
- Save button (`Check` icon) disabled when `siblingConflict !== null`.
- One-line inline warning under the name input row:
  > A subcategory named "Pokémon" already exists under Hobbies.
- Reactive — updates as the user types the name or changes the parent.

## Implementation

**Files touched:**
- `src/lib/components/widgets/CategoryManager.svelte` — dropdown, conflict derivation, disabled state, warning.
- `src/lib/i18n/{en,it,da,fr,es}.ts` and `src/lib/i18n/types.ts` — two new keys: `categories.parent`, `categories.duplicateSubcategory`.

**No backend / DB changes.** `editCategory()` already persists `parent_id`.

**Estimated change size:** ~30 lines in CategoryManager + 5 i18n string additions.

## Out of Scope

- Promoting a subcategory to top-level.
- Demoting a top-level category to subcategory.
- Bulk move / multi-select.
- Renaming a top-level category triggering re-uniqueness checks on its children.
