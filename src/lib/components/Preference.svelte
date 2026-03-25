<script lang="ts">
    import { preferences } from "$lib/stores/preferences";

    import type { Preference as PreferenceType } from '$lib/types';
    import { t } from '$lib/i18n';

    let {
        preference = {} as PreferenceType,
        index = 0
    }: { preference?: PreferenceType; index?: number } = $props();

    const togglePreference = () => {
        $preferences[index].value = !$preferences[index].value;
    }
</script>

<div class="flex items-center justify-between py-4 border-b dark:border-zinc-800 border-zinc-300">
    <div>
        <p class="text-sm text-zinc-900 dark:text-zinc-50 font-medium">{preference.title}</p>
        <p class="text-sm text-zinc-500">
            {preference.description}
        </p>
    </div>
    <button
        role="switch"
        aria-checked={preference.value}
        aria-label={`${preference.title}: ${preference.value ? t('common.on') : t('common.off')}`}
        class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out {preference.value ? 'bg-indigo-600' : 'dark:bg-zinc-800 bg-zinc-300'}"
        onclick={togglePreference}
    >
        <span class="inline-block size-5 transform rounded-full bg-zinc-50 transition duration-200 ease-in-out {preference.value ? 'translate-x-5' : 'translate-x-0'} my-auto"></span>
    </button>
</div>