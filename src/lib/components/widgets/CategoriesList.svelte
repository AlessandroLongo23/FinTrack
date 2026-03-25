<script lang="ts">
    import { widgetStyle, widgetTitleStyle, colors } from '$lib/stores/appearance';
    import { editCategory } from '$lib/utils/categories.svelte';
    import { categories } from '$lib/stores/categories';
    import { Folder } from 'lucide-svelte';
    
    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Modal from '$lib/components/Modal.svelte';

    import type { Category } from '$lib/types';

    import { t } from '$lib/i18n';

    let items: Category[] = $state([]);
    let isModalOpen: boolean = $state(false);
    let selectedCategory: Category | null = $state(null);

    $effect(() => {
        items = $categories;
    });

    const toggleModal = (category: Category | null = null) => {
        selectedCategory = category;
        isModalOpen = !isModalOpen;
    }

    const closeModal = () => {
        isModalOpen = false;
        selectedCategory = null;
    }

    const selectColor = async (hex_color: string) => {
        if (selectedCategory) {
            await editCategory({
                ...selectedCategory,
                hex_color
            });
            closeModal();
        }
    }
</script>

<div class="flex flex-col w-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row justify-between items-center gap-2 p-3 ps-6 border-b">
        <div class="flex flex-row items-center gap-2">
            <Folder class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">{t('categories.title')}</p>
        </div>
    </div>

    <div class="flex flex-col w-full gap-2 p-6">
        {#each items as category (category.id)}
            <button 
                onclick={() => toggleModal(category)}
                class="flex flex-row items-center justify-between w-full px-4 py-3 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
                <div class="flex flex-row items-center gap-3">
                    <div class="size-4 rounded-full" style="background-color: {category.hex_color.replaceAll('0xff', '#')};"></div>
                    <div class="flex flex-col items-start">
                        <p class="text-sm font-medium">{category.name}</p>
                        {#if category.subcategory_name}
                            <p class="text-xs text-zinc-500">{category.subcategory_name}</p>
                        {/if}
                    </div>
                </div>
            </button>
        {/each}
    </div>
</div>

<Modal isOpen={isModalOpen} onClose={closeModal} title={t('categories.manageCategory')}>
    <div class="flex flex-col">
        <div class="flex flex-row items-center gap-4 px-6 py-4 border-b">
            <Folder class="size-5"/>
            <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                {t('categories.editCategoryColor')}
            </p>
        </div>

        <div class="flex flex-col gap-6 p-6">
            <ColorPicker 
                selectedColor={selectedCategory?.hex_color || colors[0].hex}
                onColorSelect={selectColor}
            />
        </div>
    </div>
</Modal>
