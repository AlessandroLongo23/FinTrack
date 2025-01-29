<script>
    import { themeStore } from '$lib/stores/theme.svelte.js';

    let { feature, index } = $props();
</script>

<div class="flex flex-col items-center space-y-2 border-zinc-800 p-4 rounded-lg">
    <img
        alt={`FinTrack App Screenshot ${index + 1}`}
        class="overflow-hidden rounded-lg object-cover object-center"
        style={'aspect-ratio: 3/4;'}
        height="400"
        src="./placeholder-{$themeStore}.svg"
        width="300"
    />
    <h3 class="text-xl font-bold">{feature.title}</h3>
    <p class="text-zinc-500 dark:text-zinc-400 text-center">
        {feature.description}
    </p>
</div>