import { categories, activeCategory } from '$lib/stores/categories';
import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase';
import type { Category, User } from '$lib/types';
import { getDefaultIdentity } from '$lib/icons/solarIcons';

export const loadCategories = async (user_id: string): Promise<void> => {
    if (!supabase) return;
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user_id)
        .order('order', { ascending: true });

    if (error) {
        console.error('Error fetching categories:', error);
        notificationPopup.error('Error fetching categories!');
        return;
    }

    categories.update(() => data as Category[]);
};

export const addCategory = async (category: Partial<Category> & { currency?: string }, user: User): Promise<void> => {
    if (!supabase) return;
    try {
        const { data, error } = await supabase
            .from('categories')
            .insert({
                user_id: user.id,
                name: category.name,
                subcategory_name: category.subcategory_name ?? null,
                hex_color: category.hex_color,
                icon: category.icon ?? null,
                parent_id: category.parent_id ?? null,
            })
            .select();

        if (error) {
            console.error(error);
            notificationPopup.error('Error adding category!');
            return;
        }

        const newCategory = (data as Category[])[0];

        categories.update(currentCategories => {
            const newCategories = [...currentCategories, newCategory];

            if (newCategories.length === 1) {
                activeCategory.set(newCategory);
            }
            return newCategories;
        });

        notificationPopup.success('Category added successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error adding category!');
    }
};

export const editCategory = async (category: Category): Promise<void> => {
    if (!supabase) return;
    try {
        const { error } = await supabase
            .from('categories')
            .update({
                name: category.name,
                subcategory_name: category.subcategory_name,
                hex_color: category.hex_color,
                icon: category.icon ?? null,
                parent_id: category.parent_id ?? null
            })
            .eq('id', category.id);

        if (error) {
            console.error(error);
            notificationPopup.error('Error editing category!');
            return;
        }

        categories.update(currentCategories => {
            return currentCategories.map(b =>
                b.id === category.id ? category : b
            );
        });

        activeCategory.update(current => {
            if (current && current.id === category.id) {
                return category;
            }
            return current;
        });

        notificationPopup.success('Category updated successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error editing category!');
    }
};

export const deleteCategory = async (category: Category): Promise<void> => {
    if (!supabase) return;
    try {
        // Delete subcategories first (children whose parent_id = category.id)
        await supabase
            .from('categories')
            .delete()
            .eq('parent_id', category.id);

        const { error } = await supabase
            .from('categories')
            .delete()
            .eq('id', category.id);

        if (error) {
            console.error(error);
            notificationPopup.error('Error deleting category!');
            return;
        }

        categories.update(currentCategories => {
            const remainingCategories = currentCategories.filter(b => b.id !== category.id);
            if (remainingCategories.length > 0) {
                activeCategory.update(current => {
                    if (current && current.id === category.id) {
                        activeCategory.set(remainingCategories[0]);
                    }
                    return current;
                });
            } else {
                activeCategory.set(null);
            }
            return remainingCategories;
        });

        notificationPopup.success('Category deleted successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error deleting category!');
    }
};

export const reorderCategories = async (ordered: Category[]): Promise<void> => {
    if (!supabase) return;
    try {
        await Promise.all(
            ordered.map((cat, idx) =>
                supabase!.from('categories').update({ order: idx }).eq('id', cat.id)
            )
        );
        categories.update(current =>
            current.map(c => {
                const idx = ordered.findIndex(o => o.id === c.id);
                return idx === -1 ? c : { ...c, order: idx };
            })
        );
    } catch (error) {
        console.error('Error reordering categories:', error);
        notificationPopup.error('Error reordering categories!');
    }
};

/** One-time migration: for any category missing an icon or using a legacy hex color,
 *  auto-assign a Solar icon and OKLCH color based on the category name.
 *  Safe to call on every CategoryManager open — it only updates rows that need it. */
export const applyDefaultIdentities = async (): Promise<void> => {
    if (!supabase) return;
    let currentCategories: Category[] = [];
    const unsub = categories.subscribe(v => { currentCategories = v; });
    unsub();

    const needsUpdate = currentCategories.filter(c =>
        !c.icon || !c.hex_color.startsWith('oklch')
    );

    for (const cat of needsUpdate) {
        const { icon, color } = getDefaultIdentity(cat.name);
        await editCategory({
            ...cat,
            icon: cat.icon || icon,
            hex_color: cat.hex_color.startsWith('oklch') ? cat.hex_color : color
        });
    }
};
