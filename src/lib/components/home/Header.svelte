<script lang="ts">
    import ThemeToggle from '$lib/components/ThemeToggle.svelte';
    import LoginModal from '$lib/components/home/LoginModal.svelte';
    import RegisterModal from '$lib/components/home/RegisterModal.svelte';

    let isLoginModalOpen = $state(false);
    let isRegisterModalOpen = $state(false);
    let isInstantTransition = $state(false);
    let scrolled = $state(false);

    $effect(() => {
        const handler = () => { scrolled = window.scrollY > 10; };
        window.addEventListener('scroll', handler, { passive: true });
        return () => window.removeEventListener('scroll', handler);
    });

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

<header
    class="px-4 lg:px-6 h-14 flex items-center sticky top-0 bg-background/80 backdrop-blur-sm"
    class:border-b={scrolled}
    class:border-border={scrolled}
    style="z-index: var(--z-elevated);"
>
    <div class="flex gap-8 items-center">
        <a href="/" class="flex items-center gap-2.5">
            <img
                src="/icon cropped.png"
                alt="FinTrack logo"
                class="h-8 w-8 rounded-lg object-cover"
            />
            <span class="flex text-xl font-bold tracking-tight items-center gap-0">
                <span class="text-foreground">Fin</span>
                <span class="text-brand">Track</span>
            </span>
        </a>
    </div>

    <nav class="ml-auto flex gap-8 items-center">
        <div class="hidden md:flex gap-8">
            <a class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-[var(--duration-base)]" href="#features">Features</a>
            <a class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-[var(--duration-base)]" href="#budgeting">Budgeting</a>
            <a class="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-[var(--duration-base)]" href="#reviews">Reviews</a>
        </div>

        <div class="flex gap-2">
            <button onclick={openLoginModal} class="btn-secondary h-9 px-4 text-sm cursor-pointer">
                Login
            </button>
            <button onclick={openRegisterModal} class="btn-brand h-9 px-4 text-sm cursor-pointer">
                Register
            </button>

            <ThemeToggle />
        </div>
    </nav>
</header>

<!-- Modals must be outside <header> — backdrop-filter on header creates a new fixed containing block -->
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
