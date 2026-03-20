<script lang="ts">
    interface Bank {
        name: string;
        hex_color: string;
    }

    let {
        selectedBank = $bindable(),
        bank
    }: { selectedBank: Bank | null; bank: Bank } = $props();
</script>

<button
    class="flex flex-col items-center p-4 rounded-lg border transition-all duration-200
    {selectedBank?.name === bank.name ? 
        'border-' + bank.hex_color + '-500 bg-' + bank.hex_color + '-500/10' : 
        'border-zinc-200 dark:border-zinc-800 hover:border-' + bank.hex_color + '-500 hover:bg-' + bank.hex_color + '-500/10'}"
        onclick={() => selectedBank = bank}
    >
    <img 
        src="/{bank.name === selectedBank?.name ? 'placeholder-dark' : 'placeholder-light'}.svg"
        alt="{bank.name} logo"
        class="w-12 h-12 mb-2 rounded-sm"
    />
    <span class="text-sm font-medium dark:text-zinc-50">{bank.name}</span>
</button>