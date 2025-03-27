<script>
    import { Landmark, TabletSmartphone, EllipsisVertical, X, SquarePen } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts.js';
    import { switchActiveAccountData } from '$lib/stores/accountData.js';
    import { editAccount, deleteAccount } from '$lib/utils/accounts.svelte.js';
    import { currencies } from '$lib/stores/currency.js';
    import { formatAmount } from '$lib/utils/format.svelte.js';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Modal from '$lib/components/Modal.svelte';

    let { account } = $props();
    
    let currentAccount = $state(account);
    let editableAccount = $state({
        name: account.name,
        type: account.type,
        hex_color: account.hex_color,
        currency: account.currency
    });

    let isModalOpen = $state(false);
    let isAllAccountsView = $derived($activeAccount === null);

    $effect(() => {
        const unsubscribe = accounts.subscribe(currentAccounts => {
            const updatedAccount = currentAccounts.find(a => a.id === account.id);
            if (updatedAccount) {
                currentAccount = updatedAccount;
                if (!isModalOpen) {
                    editableAccount = {
                        name: updatedAccount.name,
                        type: updatedAccount.type,
                        hex_color: updatedAccount.hex_color,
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
            hex_color: currentAccount.hex_color,
            currency: currentAccount.currency
        };
        isModalOpen = true;
    }

    const closeModal = () => {
        isModalOpen = false;
    }

    const handleSave = async () => {
        const updatedAccount = {
            ...currentAccount,
            name: editableAccount.name,
            type: editableAccount.type,
            hex_color: editableAccount.hex_color,
            currency: editableAccount.currency,
        };

        await editAccount(updatedAccount);
        closeModal();
    }

    const handleDelete = async () => {
        await deleteAccount(currentAccount);
        closeModal();
    }

    const handleColorSelect = (hex_color) => {
        editableAccount.hex_color = hex_color;
    }
</script>

<button 
    onclick={switchAccount}
    onkeydown={(e) => e.key === 'Enter' && switchAccount(e)}
    type="button"
    class="flex flex-row w-full h-full rounded-lg animate-appear border cursor-pointer bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all duration-200"
>
    <div class="{currentAccount.id === $activeAccount?.id ? 'w-[8px]' : 'w-0'} h-full transition-all duration-200 rounded-l-lg" style="background-color: {currentAccount.hex_color};"></div>

    <div class="flex flex-col items-start gap-3 w-full p-4">
        <div class="flex items-center justify-between w-full">
            <div class="flex flex-row items-center gap-2">
                <div class="size-3 rounded-full" style="background-color: {currentAccount.hex_color};"></div>
                <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-100">{currentAccount.name}</p>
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
        
        <div class="flex flex-row items-center justify-between w-full">
            <div class="flex flex-row items-center gap-2 rounded-full px-3 py-1" style="
                border: {currentAccount.id === $activeAccount?.id ? currentAccount.hex_color : 'rgb(113 113 122)'} 1px solid;
                background-color: {currentAccount.id === $activeAccount?.id ? currentAccount.hex_color : 'rgb(113 113 122)'}10;
            ">
                {#if currentAccount.type === 'Bank'}
                    <Landmark class="size-3" style="color: {currentAccount.id === $activeAccount?.id ? currentAccount.hex_color : 'rgb(113 113 122)'}"/>
                {/if}
                {#if currentAccount.type === 'Mobile'}
                    <TabletSmartphone class="size-3" style="color: {currentAccount.id === $activeAccount?.id ? currentAccount.hex_color : 'rgb(113 113 122)'}"/>
                {/if}
                <p class="text-xs" style="color: {currentAccount.id === $activeAccount?.id ? currentAccount.hex_color : 'rgb(113 113 122)'}">{currentAccount.type}</p>
            </div>
            
            <div class="flex flex-row items-center gap-1">
                <p class="text-xs text-zinc-500">{currencies[currentAccount.currency]}</p>
                <p class="text-xl font-bold dark:text-zinc-50 text-zinc-900">{@html formatAmount(account.balance, currencies[currentAccount.currency], false)}</p>
            </div>
        </div>
    </div>
</button>

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="bg-card text-card-foreground w-full max-w-xl rounded-lg shadow-lg relative">
        <div class="flex items-center justify-between px-6 py-4 border-b">
            <div class="flex flex-row items-center gap-3">
                <SquarePen class="size-5 text-zinc-900 dark:text-zinc-50" />
                <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Edit Account</p>
            </div>

            <button onclick={closeModal} class="rounded-full p-2 hover:bg-muted transition-colors">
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
                    <ColorPicker 
                        selectedColor={editableAccount.hex_color}
                        onColorSelect={handleColorSelect}
                    />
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
                    disabled={!editableAccount.name || !editableAccount.type || !editableAccount.hex_color}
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
</Modal>