<script>
    import { page } from '$app/stores';
    let { children } = $props();
    
    let error = $derived($page.url.searchParams.get('error'));
</script>

{@render children()}