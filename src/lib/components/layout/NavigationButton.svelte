<script lang="ts">
    import { page } from '$app/stores';
    const {
        icon,
        href,
        text
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }: { icon: any; href: string; text: string } = $props();

    const isActive = $derived($page.url.pathname.endsWith(href.split('/').pop() ?? ''));
</script>

<a
    {href}
    class={isActive ? 'nav-link-active' : 'nav-link'}
    aria-current={isActive ? 'page' : undefined}
>
    <svelte:component this={icon} class="size-5 flex-shrink-0" aria-hidden="true" />
    <span class="w-auto overflow-hidden whitespace-nowrap">
        {text}
    </span>
</a>
