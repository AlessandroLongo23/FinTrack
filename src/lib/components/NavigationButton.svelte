<script>
    export let href = '';
    export let text = '';
    export let icon = '';

    export let active = false;
</script>

<a href={href} class="flex flex-row gap-6 items-center rounded-xl px-4 py-2 w-full transition duration-200 {active ? 'text-white bg-neutral-700' : 'text-white/30 hover:bg-neutral-700' }">
    <i class="{icon} fa-lg"></i>
    <p class="text-xl">{text}</p>
</a>