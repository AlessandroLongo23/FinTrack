<script lang="ts">
    import Icon from '@iconify/svelte';
    import { iconStyle } from '$lib/stores/iconStyle';

    let {
        name,
        size = 20,
        class: className = '',
        style = ''
    }: {
        name: string;
        size?: number;
        class?: string;
        style?: string;
    } = $props();

    // `name` is a base id like 'solar:wallet' — append the user's chosen style
    const fullName = $derived(`${name}-${$iconStyle}`);
</script>

<Icon icon={fullName} width={size} height={size} class={className} {style} />
