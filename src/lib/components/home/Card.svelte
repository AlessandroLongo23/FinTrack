<script lang="ts">
    let { title, description }: { title: string; description: string } = $props();
</script>

<div class="flex flex-col items-center p-6 bg-zinc-50 dark:bg-zinc-800 rounded-lg shadow-md">
    <p class="text-xl font-bold mb-2 text-zinc-900 dark:text-zinc-50">{title}</p>
    <p class="text-center text-zinc-600 dark:text-zinc-400">{description}</p>
</div>