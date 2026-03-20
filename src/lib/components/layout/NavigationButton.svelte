<script lang="ts">
    import { page } from '$app/stores';
    const {
        icon,
        href,
        text
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }: { icon: any; href: string; text: string } = $props();
</script>

<a 
    href={href} 
    class="
        flex items-center gap-3 px-3 py-2 relative text-sm
        before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-0.5 before:h-0 before:transition-all before:duration-100 hover:before:h-full
        {$page.url.pathname.endsWith(href.split('/').pop() ?? '') ? 'text-indigo-500 before:bg-indigo-500 before:h-full' : 'text-zinc-500 before:bg-zinc-500'}
    "
>
    <svelte:component this={icon} class="size-5 flex-shrink-0"/>
    <span class="w-auto overflow-hidden whitespace-nowrap">
        {text}
    </span>
</a>