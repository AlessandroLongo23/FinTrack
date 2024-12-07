<script>
    let { review } = $props();
</script>

<div class="flex flex-col items-center space-y-2 border p-4 rounded-lg">
    <img
        alt={`${review.name} avatar`}
        class="rounded-full"
        height="60"
        src="/placeholder.svg"
        style="aspect-ratio: 60/60; object-fit: cover;"
        width="60"
    />
    <h3 class="text-xl font-bold">{review.name}</h3>
    <p class="text-sm text-zinc-500 dark:text-zinc-400">{review.role}</p>
    <p class="text-center italic">&quot;{review.content}&quot;</p>
</div>