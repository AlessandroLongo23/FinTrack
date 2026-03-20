<script lang="ts">
    import { notificationPopup } from '$lib/stores/notificationPopup';

    import NotificationPopup from '$lib/components/NotificationPopup.svelte';
</script>

{#each $notificationPopup as { id, message, type, position }}
    <NotificationPopup {message} {type} {position} />
{/each}