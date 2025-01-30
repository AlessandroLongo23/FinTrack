<script>
    const props = $props();
</script>

<!-- <a href={props.href} class="
    flex items-center gap-3 rounded-lg px-4 py-2 transition-all duration-200
    {props.active ? 'bg-zinc-200 dark:bg-zinc-900 text-zinc-950 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-500'}
    hover:bg-zinc-200 hover:text-zinc-950 dark:hover:bg-zinc-900 dark:hover:text-zinc-50
"> -->
<a href={props.href} class="
    flex items-center gap-3 px-4 py-2 transition-all duration-200 relative text-sm
    {props.active ? 'text-zinc-950 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-500'}
    before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-0.5 before:h-0 before:bg-zinc-500 before:transition-all before:duration-100
    hover:before:h-full
    after:absolute after:left-0 after:top-1/2 after:-translate-y-1/2 after:h-0 after:w-full after:bg-linear-to-r after:from-zinc-200 after:to-zinc-100 after:transition-all after:duration-100 after:-z-10 after:transform-gpu
    dark:after:from-zinc-900 dark:after:to-zinc-925
    hover:after:h-full
    {props.active ? 'before:bg-zinc-950 dark:before:bg-zinc-50 before:h-full after:h-full' : ''}
">
    <props.pageicon class="size-5"/>
    {props.text}
</a>