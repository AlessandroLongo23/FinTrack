<script>
    import { isHovering } from '$lib/stores/appearance.svelte.js';
    import { page } from '$app/stores';

    const props = $props();
</script>

<a 
    href={props.href} 
    class="
        flex items-center gap-3 px-3 py-2 relative text-sm
        before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-0.5 before:h-0  before:transition-all before:duration-100 hover:before:h-full
        {$page.url.pathname.endsWith(props.href.split('/').pop()) ? 'text-indigo-500 before:bg-indigo-500 before:h-full' : 'text-zinc-500 before:bg-zinc-500'}
    "
>
    <props.pageicon class="size-5 flex-shrink-0"/>
    <span class="{$isHovering ? 'opacity-100 w-auto' : 'opacity-0 w-0 overflow-hidden'} whitespace-nowrap">
        {props.text}
    </span>
</a>