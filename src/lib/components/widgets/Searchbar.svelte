<script lang="ts">
    import { Search, X } from 'lucide-svelte';
    import { searchStore } from '$lib/stores/search.svelte';
    import { t } from '$lib/i18n';
    
    let inputRef: HTMLInputElement | undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchStore.toggleActive();
            inputRef?.focus();
        }

        if (e.key === 'Escape') {
            searchStore.clear();
            inputRef?.blur();
        }
    };

    $effect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    });
</script>

<div class="relative flex items-center">
    <div class="absolute left-2 text-zinc-400">
        <Search size={18} />
    </div>
    
    <input
        bind:this={inputRef}
        type="text"
        placeholder={t('searchbar.placeholder')}
        class="w-full py-1.5 pl-9 pr-8 text-sm bg-transparent border rounded-lg
               dark:border-zinc-800 border-zinc-200
               dark:focus:border-zinc-700 focus:border-zinc-300
               dark:text-zinc-100 text-zinc-900
               placeholder:text-zinc-400
               outline-none transition-all duration-200"
        value={searchStore.query}
        oninput={(e) => searchStore.setQuery((e.target as HTMLInputElement).value)}
        onfocus={() => searchStore.isActive = true}
        onblur={() => !searchStore.query && (searchStore.isActive = false)}
    />
    
    {#if searchStore.query}
        <button
            class="absolute right-2 p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-md
                   transition-colors duration-200"
            onclick={() => searchStore.clear()}
            aria-label={t('searchbar.clearSearch')}
        >
            <X size={14} />
        </button>
    {/if}
</div> 