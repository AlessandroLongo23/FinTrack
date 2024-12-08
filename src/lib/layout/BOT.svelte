<script>
    import { onMount } from "svelte";
    let message = $state('');
    
    const sendMessage = () => {
        console.log(message);
        message = '';
    }

    onMount(() => {
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    })
</script>

<div class="flex flex-row justify-center items-center mb-8 gap-4 rounded-lg">
    <input 
        bind:value={message}
        type='text' 
        class="flex flex-col w-1/3 px-8 py-2 bg-white rounded-full"
        placeholder="Ask me anything"
    />
    <button onclick={sendMessage} class=" bg-indigo-500 hover:bg-indigo-600 active:bg-indigo-700 rounded-full px-2 py-1 text-zinc-50 text-xl" aria-label='send'><i class="scale-90 fa-solid fa-paper-plane -translate-x-0.5"></i></button>
</div>