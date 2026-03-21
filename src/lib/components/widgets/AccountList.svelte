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
    $effect(() => { items = $accounts.map(account => ({ ...account })); });

    const handleDndConsider = (e: CustomEvent<{ items: AccountType[] }>) => { items = e.detail.items; };
    const handleDndFinalize = (e: CustomEvent<{ items: AccountType[] }>) => {
        items = e.detail.items;
        reorderAccounts(items);
    };

    let isModalOpen = $state(false);
    let newAccount = $state({ name: '', type: '', hex_color: colors[0].hex, currency: Currency.EUR });

    const toggleModal = () => { isModalOpen = !isModalOpen; };
    const closeModal  = () => { isModalOpen = false; };
    const handleColorSelect = (hex_color: string) => { newAccount.hex_color = hex_color; };

    const handleProceed = async () => {
        if (!user) return;
        await addAccount(newAccount, user);
        newAccount = { name: '', type: '', hex_color: colors[0].hex, currency: Currency.EUR };
        closeModal();
    };
</script>

<div class="flex flex-col h-full transition-all duration-500 ease-in-out {widgetStyle}">
    <div class="card-header">
        <div class="flex items-center gap-2">
            <CreditCard class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
            <p class={widgetTitleStyle}>Accounts</p>
        </div>
        <button onclick={toggleModal} class="btn-ghost" aria-label="Add new account">
            <Plus class="size-4" aria-hidden="true" />
            <span class="text-sm font-medium">Add New</span>
        </button>
    </div>

    <div
        class="flex flex-col gap-3 flex-1 min-h-0 overflow-y-auto scroll-hidden p-4"
        use:dndzone={{items, flipDurationMs: 300}}
        onconsider={handleDndConsider}
        onfinalize={handleDndFinalize}
        aria-label="Accounts list (drag to reorder)"
    >
        {#each items as account (account.id)}
            <div class="touch-none">
                <Account {account} />
            </div>
        {/each}
    </div>
</div>

<!-- Add account modal -->
<Modal isOpen={isModalOpen} onClose={closeModal} title="Add account">
    <div class="card w-full max-w-lg" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <p class="section-title">Add New Account</p>
            <button onclick={closeModal} class="btn-icon" aria-label="Close modal">
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <div class="card-body flex flex-col gap-5">
            <div class="form-group">
                <label for="new-account-name" class="label-base">Name</label>
                <input
                    type="text"
                    id="new-account-name"
                    bind:value={newAccount.name}
                    class="input-base"
                    placeholder="Account name"
                />
            </div>

            <div class="flex gap-4">
                <div class="form-group flex-1">
                    <label for="new-account-type" class="label-base">Type</label>
                    <select id="new-account-type" bind:value={newAccount.type} class="input-base cursor-pointer">
                        <option value="Bank">Bank</option>
                        <option value="Mobile">Mobile</option>
                    </select>
                </div>

                <div class="form-group flex-1">
                    <label for="new-account-currency" class="label-base">Currency</label>
                    <select id="new-account-currency" bind:value={newAccount.currency} class="input-base cursor-pointer">
                        <option value="EUR">EUR</option>
                        <option value="DKK">DKK</option>
                    </select>
                </div>

                <div class="form-group items-center">
                    <span class="label-base">Color</span>
                    <ColorPicker selectedColor={newAccount.hex_color} onColorSelect={handleColorSelect} />
                </div>
            </div>

            <button
                onclick={handleProceed}
                disabled={!newAccount.name || !newAccount.type || !newAccount.hex_color}
                class="btn-brand w-full justify-center py-2.5"
            >
                Add Account
            </button>
        </div>
    </div>
</Modal>
