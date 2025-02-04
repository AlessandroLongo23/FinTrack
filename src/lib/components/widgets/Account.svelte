<script>
    import { activeAccount, accounts, editAccount } from '$lib/stores/accounts.svelte.js';
    import { Landmark, TabletSmartphone, EllipsisVertical, X } from 'lucide-svelte';
    import { switchActiveAccountData } from '$lib/stores/accountData.svelte.js';
    import { currencies } from '$lib/stores/currency.svelte.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';
    import { colors } from '$lib/stores/appearance.svelte.js';
    import { fade, scale, fly } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';

    let { account } = $props();
    
    let currentAccount = $state(account);
    let editableAccount = $state({
        name: account.name,
        type: account.type,
        hexColor: account.hexColor,
        currency: account.currency
    });

    let isModalOpen = $state(false);
    let showColorPicker = $state(false);

    $effect(() => {
        const unsubscribe = accounts.subscribe(currentAccounts => {
            const updatedAccount = currentAccounts.find(a => a.id === account.id);
            if (updatedAccount) {
                currentAccount = updatedAccount;
                if (!isModalOpen) {
                    editableAccount = {
                        name: updatedAccount.name,
                        type: updatedAccount.type,
                        hexColor: updatedAccount.hexColor,
                        currency: updatedAccount.currency
                    };
                }
            }
        });

        return () => unsubscribe();
    });

    const switchAccount = (e) => {
        e.stopPropagation();
        activeAccount.set(currentAccount);
        switchActiveAccountData(currentAccount.id);
    }

    const openEditModal = (e) => {
        e.stopPropagation();
        editableAccount = {
            name: currentAccount.name,
            type: currentAccount.type,
            hexColor: currentAccount.hexColor,
            currency: currentAccount.currency
        };
        isModalOpen = true;
    }

    const closeModal = () => {
        isModalOpen = false;
        showColorPicker = false;
    }

    const toggleColorPicker = () => {
        showColorPicker = !showColorPicker;
    }

    const selectColor = (hexColor) => {
        editableAccount.hexColor = hexColor;
        showColorPicker = false;
    }

    const handleSave = async () => {
        const updatedAccount = {
            ...currentAccount,
            name: editableAccount.name,
            type: editableAccount.type,
            hexColor: editableAccount.hexColor,
            currency: editableAccount.currency,
        };

        await editAccount(updatedAccount);
        closeModal();
    }

    const handleDelete = async () => {
        await deleteAccount(currentAccount.id);
        closeModal();
    }
</script>

<button 
    onclick={switchAccount}
    onkeydown={(e) => e.key === 'Enter' && switchAccount(e)}
    type="button"
    class="flex flex-row w-full rounded-lg animate-appear border cursor-pointer bg-zinc-50 dark:bg-zinc-900"
>
    <div class="{currentAccount.id === $activeAccount.id ? 'w-[8px]' : 'w-0'} h-full transition-all duration-200 rounded-l-lg" style="background-color: {currentAccount.hexColor};"></div>

    <div class="flex flex-col items-start gap-2 w-full p-4">
        <div class="flex items-center justify-between w-full">
            <div class="flex flex-row items-center gap-2">
                <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-100 ">{currentAccount.name}</p>
            </div>

            <div 
                role="button"
                tabindex="0"
                onclick={openEditModal}
                onkeydown={(e) => e.key === 'Enter' && openEditModal(e)}
                class="rounded hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
                <EllipsisVertical class="size-6 text-zinc-900 dark:text-zinc-100 p-1"/>
            </div>
        </div>
        
        <div class="flex flex-row items-center gap-2 rounded-full px-3 py-1" style="
            border: {currentAccount.id === $activeAccount.id ? currentAccount.hexColor : 'rgb(113 113 122)'} 1px solid;
            background-color: {currentAccount.id === $activeAccount.id ? currentAccount.hexColor : 'rgb(113 113 122)'}10;
        ">
            {#if currentAccount.type === 'Bank'}
                <Landmark class="size-3" style="color: {currentAccount.id === $activeAccount.id ? currentAccount.hexColor : 'rgb(113 113 122)'}"/>
            {/if}
            {#if currentAccount.type === 'Mobile'}
                <TabletSmartphone class="size-3" style="color: {currentAccount.id === $activeAccount.id ? currentAccount.hexColor : 'rgb(113 113 122)'}"/>
            {/if}
            <p class="text-xs" style="color: {currentAccount.id === $activeAccount.id ? currentAccount.hexColor : 'rgb(113 113 122)'}">{currentAccount.type}</p>
        </div>

        <p class="w-full text-right text-xl font-bold dark:text-zinc-50 text-zinc-900">{@html formatAmount(account.balance, currencies[currentAccount.currency])}</p>
    </div>
</button>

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
                <h2 class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Account</h2>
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
                        bind:value={editableAccount.name}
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
                            bind:value={editableAccount.type}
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
                            bind:value={editableAccount.currency}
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
                            style="background-color: {editableAccount.hexColor}"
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

                <div class="flex flex-row gap-4">
                    <button
                        onclick={handleDelete}
                        class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                        bg-red-500 text-zinc-50 hover:bg-red-600
                        transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                        disabled:pointer-events-none disabled:opacity-50"
                    >
                        Delete Account
                    </button>

                    <button
                        onclick={handleSave}
                        disabled={!editableAccount.name || !editableAccount.type || !editableAccount.hexColor}
                        class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
                        bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
                        hover:bg-zinc-800 dark:hover:bg-zinc-200
                        transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
                        disabled:pointer-events-none disabled:opacity-50"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    </div>

{/if}