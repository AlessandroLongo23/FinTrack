import { categories, activeCategory } from '$lib/stores/categories.js';
import { notificationPopup } from '$lib/stores/notificationPopup';
import { supabase } from '$lib/supabase.js';

export const loadCategories = async (user_id) => {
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

    categories.set(data);
}

export const addCategory = async (category, user) => {
    try {
        let currentCategories;
        const unsubCategories = categories.subscribe(value => {
            currentCategories = value;
        });
        unsubCategories();

        const order = currentCategories.length;    

        let { data, error } = await supabase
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

        categories.update(currentCategories => {
            const newCategories = [...currentCategories, data[0]];

            if (newCategories.length === 1) {
                activeCategory.set(data[0]);
            }
            return newCategories;
        });

        notificationPopup.success('Category added successfully!');
    } catch (error) {
        console.error(error);
        notificationPopup.error('Error adding category!');
    }
}

export const editCategory = async (category) => {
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
            const updatedCategories = currentCategories.map(b => 
                b.id === category.id ? category : b
            );
            return updatedCategories;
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
}

export const deleteCategory = async (category) => {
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

}