<script>
    let { title, description } = $props();
</script>

<div class="flex flex-col items-center p-6 bg-white rounded-lg shadow-md">
    <h3 class="text-xl font-bold mb-2">{title}</h3>
    <p class="text-center text-zinc-600">{description}</p>
</div>