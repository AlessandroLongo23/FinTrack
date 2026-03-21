<script lang="ts">
    import LoginModal from '$lib/components/home/LoginModal.svelte';
    import RegisterModal from '$lib/components/home/RegisterModal.svelte';

    let isLoginModalOpen = $state(false);
    let isRegisterModalOpen = $state(false);
    let isInstantTransition = $state(false);

    const openRegisterModal = () => { isRegisterModalOpen = true; };
    const closeRegisterModal = () => { isRegisterModalOpen = false; };
    const openLoginModal = () => { isLoginModalOpen = true; };
    const closeLoginModal = () => { isLoginModalOpen = false; };

    const switchToRegister = () => {
        isInstantTransition = true;
        isLoginModalOpen = false;
        isRegisterModalOpen = true;
    };

    const switchToLogin = () => {
        isInstantTransition = true;
        isRegisterModalOpen = false;
        isLoginModalOpen = true;
    };
</script>

<section class="cta-section">

    <!-- Top rule -->
    <div class="cta-rule"></div>

    <div class="container mx-auto px-4 md:px-6 text-center">

        <span class="section-label" style="justify-content: center; display: flex; margin-bottom: 1.25rem;">
            Ready to start?
        </span>

        <h2 class="cta-heading">
            Take control of your<br />
            finances <span class="text-brand">today.</span>
        </h2>

        <p class="cta-sub">
            Join thousands of people who've already taken charge of their money with FinTrack.
        </p>

        <div class="cta-buttons">
            <button
                onclick={openRegisterModal}
                class="btn-brand px-8 py-3.5 text-base cursor-pointer"
            >
                Start for free
            </button>
            <button
                onclick={openLoginModal}
                class="btn-secondary px-8 py-3.5 text-base cursor-pointer"
            >
                Sign in
            </button>
        </div>

        <p class="cta-micro">
            Free to start &nbsp;·&nbsp; No credit card required &nbsp;·&nbsp; Cancel anytime
        </p>

    </div>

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
</section>

<style>
    .cta-section {
        position: relative;
        width: 100%;
        padding: 5rem 0 6rem;
        background-color: oklch(var(--background));
        overflow: hidden;
    }

    /* Radial glow from top */
    .cta-section::before {
        content: '';
        position: absolute;
        top: -10%;
        left: 50%;
        transform: translateX(-50%);
        width: 700px;
        height: 350px;
        background: radial-gradient(ellipse at center, oklch(var(--brand) / 0.05) 0%, transparent 70%);
        pointer-events: none;
    }

    .cta-rule {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: min(600px, 80%);
        height: 1px;
        background: linear-gradient(
            to right,
            transparent,
            oklch(var(--brand) / 0.3) 30%,
            oklch(var(--brand) / 0.3) 70%,
            transparent
        );
    }

    .cta-heading {
        font-size: clamp(2rem, 5vw, 4rem);
        font-weight: 800;
        letter-spacing: -0.035em;
        line-height: 1.08;
        color: oklch(var(--foreground));
        margin-bottom: 1.25rem;
    }

    .cta-sub {
        font-size: 1.0625rem;
        line-height: 1.7;
        color: oklch(var(--muted-foreground));
        max-width: 32rem;
        margin: 0 auto 2.5rem;
    }

    .cta-buttons {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
    }

    .cta-micro {
        font-size: 0.75rem;
        color: oklch(var(--muted-foreground) / 0.65);
        letter-spacing: 0.02em;
        margin-top: 0.5rem;
    }
</style>
