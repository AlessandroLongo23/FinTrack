<script>
    import { ListPlus } from 'lucide-svelte'
    import Modal from '$lib/components/Modal.svelte';
    import BankCard from '$lib/components/BankCard.svelte';
    import { accounts } from '$lib/stores.svelte.js'

    let isModalOpen = $state(false);

    const banks = [
        { name: 'Danske Bank', color: 'blue' },
        { name: 'Nordea', color: 'red' },
        { name: 'Jyske Bank', color: 'green' },
        { name: 'Sydbank', color: 'indigo' },
        { name: 'Nykredit', color: 'purple' }
    ];

    let selectedBank = $state(null);

    function openModal() {
        isModalOpen = true;
    }

    function closeModal() {
        isModalOpen = false;
        selectedBank = null;
    }

    function handleProceed() {
        if (!selectedBank) return;

        // Add new account to the store
        $accounts = [...$accounts, {
            name: selectedBank.name,
            type: 'bank',
            color: selectedBank.color,
            transactions: [],
            budgets: []
        }];

        closeModal();
    }
</script>

<button 
    onclick={openModal}
    class="m-1 rounded-lg flex flex-row items-center justify-center gap-4 p-6 text-left transition-all duration-200 animate-appear border shadow-md shadow-zinc-200 dark:shadow-black
    dark:bg-zinc-900 dark:hover:bg-zinc-850 dark:border-zinc-900 bg-zinc-200 hover:bg-zinc-300 border-zinc-300"
>
    <ListPlus size={20} class="dark:text-zinc-50 text-zinc-900"/>
    <p class="font-medium me-4 dark:text-zinc-50 text-zinc-900">Add new Account</p>
</button>

<Modal isOpen={isModalOpen} onClose={closeModal}>
    <div class="grid gap-6 p-6">
        <div class="flex flex-col space-y-2 text-center">
            <h3 class="text-2xl font-semibold tracking-tight">Add New Account</h3>
            <p class="text-sm text-muted-foreground">Select your bank to proceed</p>
        </div>

        <div class="grid grid-cols-3 gap-4">
            {#each banks as bank}
                <BankCard bind:selectedBank={selectedBank} bank={bank} />
            {/each}
        </div>

        <button
            onclick={handleProceed}
            disabled={!selectedBank}
            class="inline-flex w-full items-center justify-center rounded-lg bg-primary text-primary-foreground h-10 px-4 py-2 text-sm font-medium 
            transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 
            disabled:pointer-events-none disabled:opacity-50 hover:bg-primary/90"
        >
            Proceed
        </button>
    </div>
</Modal>