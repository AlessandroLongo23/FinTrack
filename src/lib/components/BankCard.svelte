<script>
    let { 
        selectedBank = $bindable(), 
        bank 
    } = $props();
</script>

<button
    class="flex flex-col items-center p-4 rounded-lg border transition-all duration-200
    {selectedBank?.name === bank.name ? 
        'border-' + bank.hexColor + '-500 bg-' + bank.hexColor + '-500/10' : 
        'border-zinc-200 dark:border-zinc-800 hover:border-' + bank.hexColor + '-500 hover:bg-' + bank.hexColor + '-500/10'}"
        onclick={() => selectedBank = bank}
    >
    <img 
        src="/{bank.name === selectedBank?.name ? 'placeholder-dark' : 'placeholder-light'}.svg"
        alt="{bank.name} logo"
        class="w-12 h-12 mb-2 rounded-sm"
    />
    <span class="text-sm font-medium dark:text-zinc-50">{bank.name}</span>
</button>