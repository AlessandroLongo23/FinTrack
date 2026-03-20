import { categories, activeCategory } from '$lib/stores/categories';
import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase';
import type { Category, User } from '$lib/types';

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
        let currentCategories: Category[] = [];
        const unsubCategories = categories.subscribe(value => {
            currentCategories = value;
        });
        unsubCategories();

        const order = currentCategories.length;

        const { data, error } = await supabase
            .from('categories')
            .insert({
                user_id: user.id,
                name: category.name,
                subcategory_name: category.subcategory_name,
                hex_color: category.hex_color,
                currency: category.currency,
                order: order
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
                hex_color: category.hex_color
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
