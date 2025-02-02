<script>
    import { activeAccount, accounts, editAccount } from '$lib/stores/accounts.svelte.js';
    import { Landmark, TabletSmartphone, EllipsisVertical } from 'lucide-svelte';
    import { widgetStyle, colors } from '$lib/stores/appearance.svelte.js';
    import { loadTransactions } from '$lib/stores/transactions.svelte.js';
    import { currencySymbols } from '$lib/stores/currency.svelte.js';
    import { loadBudgets } from '$lib/stores/budgets.svelte.js';
    import { fade, scale } from 'svelte/transition';
    import { quintOut } from 'svelte/easing';
    import { switchActiveAccountData } from '$lib/stores/accountData.svelte.js';

    import Modal from '$lib/components/Modal.svelte';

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
    let isActive = $derived($activeAccount?.id === currentAccount.id);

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

    const formatBalance = (balance) => {
        return balance.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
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
</script>

<button 
    onclick={switchAccount}
    onkeydown={(e) => e.key === 'Enter' && switchAccount(e)}
    type="button"
    class="
        flex flex-col items-start gap-2 p-6 m-1 rounded-lg transition-all duration-200 animate-appear {widgetStyle}
        ring-2 ring-zinc-500 cursor-pointer bg-zinc-100 dark:bg-zinc-900
        {isActive ? 'ring-opacity-100' : 'ring-opacity-0 hover:ring-opacity-50'}
        text-left
    "
>
    <div class="flex items-center justify-between w-full">
        <div class="flex flex-row items-center gap-2">
            <div class="size-3 rounded-full" style="background-color: {currentAccount.hexColor}"></div>
            <p class="text-xl font-medium text-zinc-900 dark:text-zinc-100 ">{currentAccount.name}</p>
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
        border: {currentAccount.hexColor} 1px solid;
        background-color: {currentAccount.hexColor}10;
    ">
        {#if currentAccount.type === 'Bank'}
            <Landmark class="size-3" style="color: {currentAccount.hexColor}"/>
        {/if}
        {#if currentAccount.type === 'Mobile'}
            <TabletSmartphone class="size-3" style="color: {currentAccount.hexColor}"/>
        {/if}
        <p class="text-xs" style="color: {currentAccount.hexColor}">{currentAccount.type}</p>
    </div>

    <p class="mt-2 text-2xl font-bold dark:text-zinc-50 text-zinc-900">{formatBalance(account.balance)} {currencySymbols[currentAccount.currency]}</p>
</button>

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="grid gap-6 p-6 bg-zinc-50 dark:bg-zinc-900">
        <div class="flex flex-col space-y-2 text-center">
            <h3 class="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Edit Account</h3>
        </div>

        <div class="flex flex-col gap-2">
            <label for="name" class="text-sm text-zinc-900 dark:text-zinc-100">Name</label>
            <input 
                type="text" 
                bind:value={editableAccount.name}
                class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                text-zinc-900 dark:text-zinc-50 placeholder:text-zinc-500 dark:placeholder:text-zinc-400
                focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400" 
                placeholder="Insert Account Name"
            />
        </div>
        
        <div class="flex flex-row gap-4">
            <div class="flex flex-col gap-2 flex-1">
                <label for="type" class="text-sm text-zinc-900 dark:text-zinc-100">Type</label>
                <select
                    bind:value={editableAccount.type}
                    class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                >
                    <option value="Bank">Bank</option>
                    <option value="Mobile">Mobile</option>
                </select>
            </div>

            <div class="flex flex-col gap-2">
                <label for="currency" class="text-sm text-zinc-900 dark:text-zinc-50">Currency</label>
                <select
                    bind:value={editableAccount.currency}
                    class="text-sm border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-2 rounded 
                    text-zinc-900 dark:text-zinc-50
                    focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400"
                >
                    <option value="EUR">EUR</option>
                    <option value="DKK">DKK</option>
                </select>
            </div>
            
            <div class="relative flex flex-col items-center gap-2">
                <label for="color" class="text-sm text-zinc-900 dark:text-zinc-50">Color</label>
                <button 
                    aria-label="colorpicker"
                    onclick={toggleColorPicker}
                    class=" text-sm size-8 rounded-lg cursor-pointer"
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
</Modal>