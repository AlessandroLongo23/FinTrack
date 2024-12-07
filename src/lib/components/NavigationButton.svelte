<script>
    export let href = '';
    export let text = '';
    export let pageicon;
    export let active = false;
</script>

<a href={href} class="flex items-center gap-3 rounded-lg px-4 py-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
    <svelte:component this={pageicon} class="h-5 w-5" />
    {text}
</a>