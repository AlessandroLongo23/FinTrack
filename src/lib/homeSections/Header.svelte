<script>
    import ThemeToggle from '$lib/components/themeToggle.svelte';
</script>

<header class="px-4 lg:px-6 h-14 flex items-center bg-white dark:bg-zinc-900 dark:text-zinc-50">
    <div class="flex gap-8">
        <a class="flex items-center justify-center" href="/">
            <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="h-6 w-6"
            >
                <path d="m8 3 4 8 5-5 5 15H2L8 3z" />
            </svg>
            <span class="sr-only">FinT</span>
        </a>

        <div class="flex gap-4">
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#features">Features</a>
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#budgeting">Budgeting</a>
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#investing">Investing</a>
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#reviews">Reviews</a>
        </div>
    </div>

    <nav class="ml-auto flex gap-4 sm:gap-6 items-between">
        

        <div class="flex gap-2">
            <a 
                href="/page2?page=login"
                class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input hover:bg-zinc-100 hover:text-zinc-900 h-9 px-4"
            >
            Login
            </a>
            <a 
                href="/page2?page=register"
                class="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 text-zinc-50 bg-zinc-900 hover:bg-zinc-800 h-9 px-4"
            >
            Register
            </a>

            <ThemeToggle />
        </div>
    </nav>
</header>