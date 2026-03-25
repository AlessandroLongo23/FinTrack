<script lang="ts">
    import { untrack } from 'svelte';
    import { Landmark, TabletSmartphone, EllipsisVertical, X, SquarePen } from 'lucide-svelte';
    import { activeAccount, accounts } from '$lib/stores/accounts';
    import { switchActiveAccountData } from '$lib/stores/accountData';
    import { editAccount, deleteAccount } from '$lib/utils/accounts.svelte';
    import { currencySymbolsMap } from '$lib/stores/currency';
    import { formatAmount } from '$lib/utils/format.svelte';
    import type { Account, Currency } from '$lib/types';

    import ColorPicker from '$lib/components/ColorPicker.svelte';
    import Modal from '$lib/components/Modal.svelte';
    import { t } from '$lib/i18n';

    let { account }: { account: Account } = $props();

    let currentAccount = $state(untrack(() => account));
    let editableAccount: Account = $state(untrack(() => ({ ...account })));
    let isModalOpen: boolean = $state(false);

    $effect(() => {
        const unsubscribe = accounts.subscribe(currentAccounts => {
            const updatedAccount = currentAccounts.find(a => a.id === account.id);
            if (updatedAccount) {
                currentAccount = updatedAccount;
                if (!isModalOpen) editableAccount = { ...updatedAccount } as Account;
            }
        });
        return () => unsubscribe();
    });

    const switchAccount = (e: Event) => {
        e.stopPropagation();
        activeAccount.set(currentAccount);
        switchActiveAccountData(currentAccount.id);
    };

    const openEditModal = (e: Event) => {
        e.stopPropagation();
        editableAccount = { ...currentAccount } as Account;
        isModalOpen = true;
    };

    const closeModal = () => { isModalOpen = false; };

    const handleSave = async () => {
        await editAccount({ ...currentAccount, ...editableAccount } as Account);
        closeModal();
    };

    const handleDelete = async () => {
        await deleteAccount(currentAccount);
        closeModal();
    };

    const handleColorSelect = (hex_color: string) => { editableAccount.hex_color = hex_color; };

    const isActive = $derived(currentAccount.id === $activeAccount?.id);
</script>

<div
    onclick={switchAccount}
    onkeydown={(e) => e.key === 'Enter' && switchAccount(e)}
    role="button"
    tabindex="0"
    class="flex flex-row w-full h-full rounded-lg animate-appear border border-border cursor-pointer transition-colors duration-200"
    style="background-color: oklch(var(--surface-hover));"
    onmouseenter={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--border))'}
    onmouseleave={(e) => (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'}
    aria-pressed={isActive}
>
    <!-- Active accent bar -->
    <div
        class="{isActive ? 'w-[6px]' : 'w-0'} h-full transition-all duration-200 rounded-l-lg flex-shrink-0"
        style="background-color: {currentAccount.hex_color};"
        aria-hidden="true"
    ></div>

    <div class="flex flex-col items-start gap-3 w-full p-4">
        <!-- Account name + menu -->
        <div class="flex items-center justify-between w-full">
            <div class="flex items-center gap-2">
                <div class="size-2.5 rounded-full" style="background-color: {currentAccount.hex_color};" aria-hidden="true"></div>
                <p class="text-sm font-semibold" style="color: oklch(var(--foreground));">{currentAccount.name}</p>
            </div>

            <button
                type="button"
                onclick={openEditModal}
                onkeydown={(e) => e.key === 'Enter' && openEditModal(e)}
                class="btn-icon size-7 p-0"
                aria-label="{t('common.edit')} {currentAccount.name}"
            >
                <EllipsisVertical class="size-4" aria-hidden="true" />
            </button>
        </div>

        <!-- Type badge + balance -->
        <div class="flex items-center justify-between w-full">
            <div
                class="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs"
                style="border: 1px solid {isActive ? currentAccount.hex_color : 'oklch(var(--border))'}; background-color: {isActive ? currentAccount.hex_color + '18' : 'transparent'}; color: {isActive ? currentAccount.hex_color : 'oklch(var(--muted-foreground))'};"
            >
                {#if currentAccount.type === 'Bank'}
                    <Landmark class="size-3" aria-hidden="true" />
                {:else if currentAccount.type === 'Mobile'}
                    <TabletSmartphone class="size-3" aria-hidden="true" />
                {/if}
                {currentAccount.type}
            </div>

            <div class="flex items-center gap-1">
                <span class="text-xs" style="color: oklch(var(--muted-foreground));">{currencySymbolsMap[currentAccount.currency as Currency]}</span>
                <p class="text-lg font-bold" style="color: oklch(var(--foreground));">
                    {@html formatAmount(account.balance, currentAccount.currency as Currency, false)}
                </p>
            </div>
        </div>
    </div>
</div>

<!-- Edit modal -->
<Modal isOpen={isModalOpen} onClose={closeModal} title={t('accounts.editAccount')}>
    <div class="card w-full max-w-xl relative" style="box-shadow: var(--shadow-lg);">
        <div class="card-header">
            <div class="flex items-center gap-2">
                <SquarePen class="size-5" style="color: oklch(var(--foreground));" aria-hidden="true" />
                <p class="section-title">{t('accounts.editAccount')}</p>
            </div>
            <button onclick={closeModal} class="btn-icon" aria-label={t('common.closeModal')}>
                <X class="size-4" aria-hidden="true" />
            </button>
        </div>

        <div class="card-body flex flex-col gap-5">
            <div class="form-group">
                <label for="account-name" class="label-base">{t('common.name')}</label>
                <input
                    type="text"
                    id="account-name"
                    bind:value={editableAccount.name}
                    class="input-base"
                    placeholder={t('accounts.accountNamePlaceholder')}
                />
            </div>

            <div class="flex flex-row gap-4">
                <div class="form-group flex-1">
                    <label for="account-type" class="label-base">{t('common.type')}</label>
                    <select id="account-type" bind:value={editableAccount.type} class="input-base cursor-pointer">
                        <option value="Bank">{t('common.bank')}</option>
                        <option value="Mobile">{t('common.mobile')}</option>
                    </select>
                </div>

                <div class="form-group flex-1">
                    <label for="account-currency" class="label-base">{t('common.currency')}</label>
                    <select id="account-currency" bind:value={editableAccount.currency} class="input-base cursor-pointer">
                        <option value="EUR">EUR</option>
                        <option value="DKK">DKK</option>
                    </select>
                </div>

                <div class="form-group items-center">
                    <span class="label-base">{t('common.color')}</span>
                    <ColorPicker selectedColor={editableAccount.hex_color} onColorSelect={handleColorSelect} />
                </div>
            </div>

            <div class="flex gap-3 pt-2">
                <button onclick={handleDelete} class="btn-danger flex-1">{t('accounts.deleteAccount')}</button>
                <button
                    onclick={handleSave}
                    disabled={!editableAccount.name || !editableAccount.type || !editableAccount.hex_color}
                    class="btn-secondary flex-1"
                >
                    {t('common.saveChanges')}
                </button>
            </div>
        </div>
    </div>
</Modal>
