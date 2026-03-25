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

    // 20 radiating lines from center (600, 200) to radius 900
    const burstLines = Array.from({ length: 20 }, (_, i) => {
        const angle = (i * 18) * (Math.PI / 180);
        return {
            x2: 600 + Math.cos(angle) * 900,
            y2: 200 + Math.sin(angle) * 900,
        };
    });
</script>

<section class="cta-section">

    <!-- Starburst radiating lines from center -->
    <svg class="cta-starburst" aria-hidden="true" viewBox="0 0 1200 400" preserveAspectRatio="xMidYMid slice">
        {#each burstLines as line}
            <line x1="600" y1="200" x2={line.x2} y2={line.y2} class="burst-line" />
        {/each}
    </svg>

    <!-- Top rule -->
    <div class="cta-rule"></div>

    <div class="container relative mx-auto px-4 md:px-6 text-center" style="z-index: 2;">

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
    /* Starburst SVG radiating lines */
    .cta-starburst {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }

    .burst-line {
        stroke: oklch(var(--brand) / 0.09);
        stroke-width: 1px;
    }

    .cta-section {
        position: relative;
        width: 100%;
        padding: 5rem 0 6rem;
        background-color: oklch(var(--background));
        overflow: hidden;
    }

    /* Radial glow from center — sits over the starburst as focal point */
    .cta-section::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 700px;
        height: 400px;
        background: radial-gradient(ellipse at center, oklch(var(--background)) 0%, oklch(var(--background) / 0.85) 35%, transparent 70%);
        pointer-events: none;
        z-index: 1;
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
