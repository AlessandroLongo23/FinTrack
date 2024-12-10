<script>
    import { preferences } from "$lib/stores/preferences.svelte";

    let {
        preference = {},
        index = 0
    } = $props();

    const togglePreference = () => {
        $preferences[index].value = !$preferences[index].value;
    }
</script>

<div class="flex items-center justify-between py-4 border-b dark:border-zinc-800 border-zinc-300">
    <div>
        <h3 class="text-sm text-zinc-900 dark:text-zinc-50 font-medium">{preference.title}</h3>
        <p class="text-sm text-zinc-500">
            {preference.description}
        </p>
    </div>
    <button
        aria-label={`Toggle ${preference.key}`}
        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out {preference.value ? 'bg-indigo-600' : 'dark:bg-zinc-800 bg-zinc-300'}"
        onclick={togglePreference}
    >
        <span class="inline-block size-5 transform rounded-full bg-zinc-50 transition duration-200 ease-in-out {preference.value ? 'translate-x-5' : 'translate-x-0'} my-auto"></span>
    </button>
</div>