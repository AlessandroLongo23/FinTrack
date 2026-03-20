<script lang="ts">
    import { themeStore } from '$lib/stores/theme';

    import type { FeatureCard } from '$lib/types';

    let { feature, index }: { feature: FeatureCard; index: number } = $props();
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
    <p class="text-xl font-bold">{feature.title}</p>
    <p class="text-zinc-500 dark:text-zinc-400 text-center">
        {feature.description}
    </p>
</div>