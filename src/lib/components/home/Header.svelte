<script lang="ts">
    import ThemeToggle from '$lib/components/ThemeToggle.svelte';
    import LoginModal from '$lib/components/home/LoginModal.svelte';
    import RegisterModal from '$lib/components/home/RegisterModal.svelte';

    let isLoginModalOpen: boolean = false;
    let isRegisterModalOpen: boolean = false;
    let isInstantTransition: boolean = false;

    const openLoginModal = () => {
        isInstantTransition = false;
        isLoginModalOpen = true;
        isRegisterModalOpen = false;
    }

    const closeLoginModal = () => {
        isInstantTransition = false;
        isLoginModalOpen = false;
    }

    const openRegisterModal = () => {
        isInstantTransition = false;
        isRegisterModalOpen = true;
        isLoginModalOpen = false;
    }

    const closeRegisterModal = () => {
        isInstantTransition = false;
        isRegisterModalOpen = false;
    }

    const switchToRegister = () => {
        isInstantTransition = true;
        isLoginModalOpen = false;
        isRegisterModalOpen = true;
    }

    const switchToLogin = () => {
        isInstantTransition = true;
        isRegisterModalOpen = false;
        isLoginModalOpen = true;
    }
</script>

<header class="px-4 lg:px-6 h-14 flex items-center bg-white dark:bg-zinc-950 dark:text-zinc-50">
    <div class="flex gap-8 items-center">
        <a href="/" class="flex items-center gap-2.5">
            <img
                src="/icon cropped.png"
                alt="FinTrack logo"
                class="h-8 w-8 rounded-lg object-cover"
            />
            <span class="hidden lg:flex text-xl font-bold tracking-tight items-center gap-0">
                <span class="text-foreground">Fin</span>
                <span class="text-brand">Track</span>
            </span>
        </a>
    </div>

    <nav class="ml-auto flex gap-8 items-center">
        <div class="flex gap-8">
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#features">Features</a>
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#budgeting">Expense Tracking</a>
            <a class="text-sm font-medium hover:underline underline-offset-4" href="#reviews">Reviews</a>
        </div>

        <div class="flex gap-2">
            <button
                onclick={openLoginModal}
                class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-100 dark:hover:bg-zinc-800 h-9 px-4 cursor-pointer"
            >
                Login
            </button>
            <button
                onclick={openRegisterModal}
                class="inline-flex items-center justify-center rounded-lg text-sm font-medium ring-offset-background focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-zinc-900 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 h-9 px-4 cursor-pointer"
            >
                Register
            </button>

            <ThemeToggle />
        </div>
    </nav>

    <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={closeLoginModal}
        onSwitchToRegister={switchToRegister}
        {isInstantTransition}
    />

    <RegisterModal 
        isOpen={isRegisterModalOpen} 
        onClose={closeRegisterModal}
        onSwitchToLogin={switchToLogin}
        {isInstantTransition}
    />
</header>