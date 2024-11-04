<script>
    import { page } from '$app/stores';

    let title = $derived(capitalize($page.url.pathname.split('/').slice(-1)[0]));

    const capitalize = (str) => {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
</script>

<div class="fixed flex flex-row justify-center items-center w-screen h-24 bg-slate-300">
    <h1 class='text-4xl'>{title}</h1>
</div>

<style>
</style>