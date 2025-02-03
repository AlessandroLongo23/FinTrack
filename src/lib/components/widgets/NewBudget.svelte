<script>
    import { widgetStyle, colors } from '$lib/stores/appearance.svelte.js';
    import { activeAccount } from '$lib/stores/accounts.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { addBudget } from '$lib/stores/budgets.svelte.js';
    import { fade, scale } from 'svelte/transition';
    import { ListPlus } from 'lucide-svelte';
    import { quintOut } from 'svelte/easing';
    
    import Modal from '$lib/components/Modal.svelte';

    let isModalOpen = $state(false);
    let showColorPicker = $state(false);

    let newBudget = $state({
        name: '',
        hexColor: colors[0].hex,
        startDate: new Date(),
        endDate: new Date(),
        amount: 0
    });

    function openModal() {
        isModalOpen = true;
    }

    function closeModal() {
        isModalOpen = false;
        showColorPicker = false;
    }

    function toggleColorPicker() {
        showColorPicker = !showColorPicker;
    }

    function selectColor(hexColor) {
        newBudget.hexColor = hexColor;
        showColorPicker = false;
    }

    const handleProceed = async () => {
        await addBudget(newBudget, $activeAccount.id);

        closeModal();
    }
</script>

<button 
    onclick={openModal}
    class="
        m-1 rounded-lg flex flex-row items-center justify-center gap-4 p-6 text-left transition-all duration-200 animate-appear 
        hover:bg-zinc-200 dark:hover:bg-zinc-800 {widgetStyle}
    "
>
    <ListPlus size={20} class="text-zinc-900 dark:text-zinc-100"/>
    <p class="text-sm font-medium me-4 text-zinc-900 dark:text-zinc-100">Add New Budget</p>
</button>

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="grid gap-6 p-6 bg-zinc-50 dark:bg-zinc-900">
        <div class="flex flex-col space-y-2 text-center">
            <h3 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Add New Budget</h3>
        </div>

        <div class="flex flex-col gap-2">
            <label for="name" class="text-sm text-zinc-900 dark:text-zinc-100">Name</label>
            <input 
                type="text" 
                bind:value={newBudget.name} 
                class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                placeholder="Insert Budget Name"
            />
        </div>

        <div class="flex flex-row gap-2">
            <div class="flex flex-col gap-2 flex-1">
                <label for="startDate" class="text-sm text-zinc-900 dark:text-zinc-100">Start Date</label>
                <input type="date" bind:value={newBudget.startDate} class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" placeholder="Insert Start Date" />
            </div>

            <div class="flex flex-col gap-2 flex-1">
                <label for="endDate" class="text-sm text-zinc-900 dark:text-zinc-100">End Date</label>
                <input type="date" bind:value={newBudget.endDate} class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" placeholder="Insert End Date" />
            </div>
        </div>
        
        <div class="flex flex-row gap-2">
            <div class="flex flex-col gap-2 flex-1">
                <label for="amount" class="text-sm text-zinc-900 dark:text-zinc-100">Amount</label>

                <div class="flex flex-row items-center w-full gap-2">
                    <input
                        type="number"
                        bind:value={newBudget.amount}
                        class="text-right text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                        text-zinc-900 dark:text-zinc-50
                        focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                        placeholder="Insert Budget Amount"
                    />
                    <p class="text-zinc-900 dark:text-zinc-100 ms-2">{currencies[$activeAccount.currency]}</p>
                </div>
            </div>
            
            <div class="flex flex-col items-center gap-2 relative px-4">
                <label for="color" class="text-zinc-900 dark:text-zinc-50">Color</label>
                <button 
                    aria-label="colorpicker"
                    onclick={toggleColorPicker}
                    class="size-8 rounded-lg cursor-pointer ring-2 ring-zinc-300 dark:ring-zinc-700"
                    style="background-color: {newBudget.hexColor}"
                ></button>
                
                {#if showColorPicker}
                    <div 
                        class="absolute top-full right-0 mt-2 p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-lg shadow-zinc-200 dark:shadow-zinc-950 z-50 border border-zinc-200 dark:border-zinc-700"
                        transition:fade={{ duration: 200 }}
                    >
                        <div class="grid grid-cols-4 gap-2 w-40">
                            {#each colors as color, i}
                                <button
                                    onclick={() => selectColor(color.hex)}
                                    class="group relative size-8 rounded-lg cursor-pointer hover:scale-110 transition-transform ring-2 ring-zinc-300 dark:ring-zinc-700"
                                    style="background-color: {color.hex}"
                                    transition:scale={{
                                        duration: 200,
                                        delay: i * 20,
                                        easing: quintOut
                                    }}
                                >
                                    <span class="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-900 dark:bg-zinc-800 text-zinc-50 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg shadow-zinc-950">
                                        {color.name}
                                    </span>
                                </button>
                            {/each}
                        </div>
                    </div>
                {/if}
            </div>
        </div>

        <button
            onclick={handleProceed}
            disabled={!newBudget.name || !newBudget.hexColor}
            class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
            bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
            hover:bg-zinc-800 dark:hover:bg-zinc-200
            transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
            disabled:pointer-events-none disabled:opacity-50"
        >
            Add Budget
        </button>
    </div>
</Modal>