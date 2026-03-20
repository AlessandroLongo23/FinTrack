<script lang="ts">
    import { widgetTitleStyle, widgetStyle, colors } from '$lib/stores/appearance';
    import { addAccount, reorderAccounts } from '$lib/utils/accounts.svelte';
    import { Plus, X, CreditCard } from 'lucide-svelte';
    import { accounts } from '$lib/stores/accounts';
    import { Currency } from '$lib/types';
    import type { Account as AccountType, User } from '$lib/types';
    import { dndzone } from 'svelte-dnd-action';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Account from '$lib/components/widgets/Account.svelte';
    import Modal from '$lib/components/Modal.svelte';

    let { user, shared = false }: { user: User | null; shared?: boolean } = $props();

    let items: AccountType[] = $state([]);

    $effect(() => {
        items = $accounts.map(account => ({ ...account }));
    });

    const handleDndConsider = (e: CustomEvent<{ items: AccountType[] }>) => {
        items = e.detail.items;
    }

    const handleDndFinalize = (e: CustomEvent<{ items: AccountType[] }>) => {
        items = e.detail.items;
        reorderAccounts(items);
    }

    let isModalOpen = $state(false);

    let newAccount = $state({
        name: '',
        type: '',
        hex_color: colors[0].hex,
        currency: Currency.EUR
    });

    const toggleModal = () => {
        isModalOpen = !isModalOpen;
    }

    const closeModal = () => {
        isModalOpen = false;
    }

    const handleColorSelect = (hex_color: string) => {
        newAccount.hex_color = hex_color;
    }

    const handleProceed = async () => {
        if (!user) return;
        await addAccount(newAccount, user);

        newAccount = {
            name: '',
            type: '',
            hex_color: colors[0].hex,
            currency: Currency.EUR,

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

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="flex items-center justify-between px-6 py-4 border-b">
        <p class="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Add New Account</p>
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
            
            <div class="relative flex flex-col gap-2">
                <label for="color" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">Color</label>
                <ColorPicker 
                    selectedColor={newAccount.hex_color}
                    onColorSelect={handleColorSelect}
                />
            </div>
        </div>

        <button
            onclick={handleProceed}
            disabled={!newAccount.name || !newAccount.type || !newAccount.hex_color}
            class="inline-flex w-full items-center justify-center rounded-lg h-10 px-4 py-2 text-sm font-medium 
            bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900
            hover:bg-zinc-800 dark:hover:bg-zinc-200
            transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:focus:ring-zinc-400
            disabled:pointer-events-none disabled:opacity-50"
        >
            Add Account
        </button>
    </div>
</Modal>