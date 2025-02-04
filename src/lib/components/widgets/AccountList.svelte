<script>
    import { widgetTitleStyle, widgetStyle, colors } from '$lib/stores/appearance.svelte.js';
    import { accounts, addAccount, reorderAccounts } from '$lib/stores/accounts.svelte.js';
    import { fade, scale, fly } from 'svelte/transition';
    import { Plus, X, CreditCard } from 'lucide-svelte';
    import { dndzone } from 'svelte-dnd-action';
    import { quintOut } from 'svelte/easing';
 
    import Account from '$lib/components/widgets/Account.svelte';

    let { user } = $props();
    
    let items = $state([]);

    $effect(() => {
        items = $accounts.map(account => ({
            id: account.id,
            ...account
        }));
    });

    function handleDndConsider(e) {
        items = e.detail.items;
    }

    function handleDndFinalize(e) {
        items = e.detail.items;
        reorderAccounts(items);
    }

    let isModalOpen = $state(false);
    let showColorPicker = $state(false);

    let newAccount = $state({
        name: '',
        type: '',
        hexColor: colors[0].hex,
        currency: 'EUR'
    });

    const toggleModal = () => {
        isModalOpen = !isModalOpen;
    }
    
    function closeModal() {
        isModalOpen = false;
        showColorPicker = false;
    }

    function toggleColorPicker() {
        showColorPicker = !showColorPicker;
    }

    function selectColor(hexColor) {
        newAccount.hexColor = hexColor;
        showColorPicker = false;
    }

    const handleProceed = async () => {
        await addAccount(newAccount, user);

        newAccount = {
            name: '',
            type: '',
            hexColor: colors[0].hex,
            currency: 'EUR'
        };

        closeModal();
    }
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="flex flex-row items-center justify-between p-3 border-b">
        <div class="flex flex-row items-center gap-2 ps-2">
            <CreditCard class="w-5 h-5 {widgetTitleStyle}" />
            <p class="{widgetTitleStyle}">Accounts</p>
        </div>

        <button onclick={toggleModal} class="flex flex-row items-center gap-2 px-4 py-2 rounded-md text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
            <Plus class="size-4" />
            <p class="text-sm font-medium">Add New</p>
        </button>
    </div>

    <div 
        class="flex flex-col gap-4 flex-1 min-h-0 overflow-y-auto scroll-hidden p-4"
        use:dndzone={{items, flipDurationMs: 300}}
        onconsider={handleDndConsider}
        onfinalize={handleDndFinalize}
    >
        {#each items as account (account.id)}
            <div class="touch-none">
                <Account {account} />
            </div>
        {/each}
    </div>
</div>

{#if isModalOpen}
    <div 
		class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center text-zinc-900 dark:text-zinc-100"
		transition:fade={{ duration: 200 }}
	>
        <div 
            transition:fly={{ duration: 300, y: 50 }}
            class="bg-card text-card-foreground w-full max-w-xl rounded-lg border shadow-lg relative"
        >
            <div class="flex items-center justify-between px-6 py-4 border-b">
                <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Add New Account</h2>
                <button onclick={closeModal} class="rounded-full p-2.5 hover:bg-muted transition-colors">
                    <X class="size-4 text-zinc-900 dark:text-zinc-100" />
                </button>
            </div>

            <div class="p-6 space-y-6">
                <div class="space-y-2">
                    <label for="name" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Name</label>
                    <input 
                        type="text" 
                        id="name"
                        bind:value={newAccount.name}
                        class="w-full px-3 py-2 border rounded-md text-zinc-900 dark:text-zinc-50 
                        focus:outline-none focus:ring-2 focus:ring-ring focus:border-input
                        bg-zinc-50 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700" 
                        placeholder="Insert Account Name"
                    />
                </div>
                
                <div class="flex flex-row gap-4">
                    <div class="flex flex-col gap-2 flex-1">
                        <label for="type" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Type</label>
                        <select
                            bind:value={newAccount.type}
                            class="w-full px-3 py-2 border rounded-md text-zinc-900 dark:text-zinc-50 
                            focus:outline-none focus:ring-2 focus:ring-ring focus:border-input
                            bg-zinc-50 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700"
                        >
                            <option value="Bank">Bank</option>
                            <option value="Mobile">Mobile</option>
                        </select>
                    </div>

                    <div class="flex flex-col gap-2">
                        <label for="currency" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Currency</label>
                        <select
                            bind:value={newAccount.currency}
                            class="w-full px-3 py-2 border rounded-md text-zinc-900 dark:text-zinc-50 
                            focus:outline-none focus:ring-2 focus:ring-ring focus:border-input
                            bg-zinc-50 dark:bg-zinc-800 border-zinc-300 dark:border-zinc-700"
                        >
                            <option value="EUR">EUR</option>
                            <option value="DKK">DKK</option>
                        </select>
                    </div>
                    
                    <div class="relative flex flex-col items-center gap-2">
                        <label for="color" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Color</label>
                        <button 
                            aria-label="colorpicker"
                            onclick={toggleColorPicker}
                            class="text-sm size-8 rounded-lg cursor-pointer"
                            style="background-color: {newAccount.hexColor}"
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
                                            class="group relative size-8 rounded-lg cursor-pointer hover:scale-110 transition-transform"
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
                    disabled={!newAccount.name || !newAccount.type || !newAccount.hexColor}
                    class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                    bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
                    hover:bg-zinc-800 dark:hover:bg-zinc-200
                    transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                    disabled:pointer-events-none disabled:opacity-50"
                >
                    Add Account
                </button>
            </div>
        </div>
    </div>
{/if}