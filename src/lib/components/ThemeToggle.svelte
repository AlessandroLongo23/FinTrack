<script lang="ts">
    import { Sun, Moon } from 'lucide-svelte';
    import { themeStore } from '$lib/stores/theme';

    const toggleTheme = () => {
        const newTheme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
        themeStore.setTheme(newTheme);
    };
</script>

<button
    class="btn-icon"
    onclick={toggleTheme}
    aria-label="Toggle theme"
>
    <div class="relative size-5 flex items-center justify-center" aria-hidden="true">
        <Sun class="absolute theme-toggle-icon size-5 rotate-0 scale-100 transition-all duration-500 dark:-rotate-90 dark:scale-0" />
        <Moon class="absolute theme-toggle-icon size-5 rotate-90 scale-0 transition-all duration-500 dark:rotate-0 dark:scale-100" />
    </div>
</button>
