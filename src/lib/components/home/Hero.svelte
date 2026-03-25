<script lang="ts">
    import { onMount } from 'svelte';
    import { themeStore } from '$lib/stores/theme';
    import LoginModal from '$lib/components/home/LoginModal.svelte';
    import RegisterModal from '$lib/components/home/RegisterModal.svelte';

    let isLoginModalOpen = $state(false);
    let isRegisterModalOpen = $state(false);
    let isInstantTransition = $state(false);
    let mounted = $state(false);

    onMount(() => {
        // Small rAF delay to ensure CSS transition fires after first paint
        requestAnimationFrame(() => { mounted = true; });
    });

    const openLoginModal = () => {
        isLoginModalOpen = true;
    };

    const closeLoginModal = () => {
        isLoginModalOpen = false;
    };

    const openRegisterModal = () => {
        isRegisterModalOpen = true;
    };

    const closeRegisterModal = () => {
        isRegisterModalOpen = false;
    };

    const switchToRegister = () => {
        isLoginModalOpen = false;
        isRegisterModalOpen = true;
    };

    const switchToLogin = () => {
        isLoginModalOpen = true;
        isRegisterModalOpen = false;
    };
</script>

<section class="relative w-full overflow-hidden py-24 md:py-36 lg:py-48 text-center">

    <!-- Gradient mesh — color atmosphere layer (rendered first, under everything) -->
    <div class="hero-mesh" aria-hidden="true"></div>

    <!-- Top-edge fade — ensures seamless blend with the header (no jarring color edge) -->
    <div class="hero-top-fade" aria-hidden="true"></div>

    <!-- Dot grid background -->
    <div
        class="hero-dots"
        aria-hidden="true"
    ></div>

    <!-- Radial glow behind content -->
    <div
        class="hero-glow"
        aria-hidden="true"
    ></div>

    <div class="container relative mx-auto px-4 md:px-6">

        <!-- Editorial label chip -->
        <div
            class="hero-label"
            class:hero-visible={mounted}
        >
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-widest border border-brand/30 text-brand bg-brand/5">
                Personal Finance, Reimagined
            </span>
        </div>

        <!-- Main headline -->
        <h1
            class="hero-headline"
            class:hero-visible={mounted}
            style="transition-delay: 80ms;"
        >
            Your money,<br/>
            <span class="text-brand">finally</span> clear.
        </h1>

        <!-- Sub-copy -->
        <p
            class="hero-sub"
            class:hero-visible={mounted}
            style="transition-delay: 160ms;"
        >
            Track spending, share expenses, manage budgets —<br class="hidden md:block" />
            all in one clean dashboard.
        </p>

        <!-- CTA buttons -->
        <div
            class="hero-ctas"
            class:hero-visible={mounted}
            style="transition-delay: 240ms;"
        >
            <button
                onclick={openRegisterModal}
                class="btn-brand px-8 py-3 text-base cursor-pointer"
            >
                Start for free
            </button>
            <button
                onclick={openLoginModal}
                class="btn-secondary px-8 py-3 text-base cursor-pointer"
            >
                Sign in →
            </button>
        </div>

        <!-- Trust micro-copy -->
        <p
            class="hero-trust"
            class:hero-visible={mounted}
            style="transition-delay: 300ms;"
        >
            No credit card needed · Takes 2 minutes to set up
        </p>

        <!-- Dashboard preview image -->
        <div
            class="hero-preview"
            class:hero-visible={mounted}
            style="transition-delay: 380ms;"
        >
            <img
                alt="FinTrack Dashboard Preview"
                class="w-full rounded-xl border border-border/50 object-cover object-top"
                src="/preview {$themeStore}.png"
            />
        </div>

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
    /* Gradient mesh — color blobs pushed away from top edge so they don't bleed into header */
    .hero-mesh {
        position: absolute;
        inset: 0;
        background:
            radial-gradient(ellipse 55% 45% at 90% 22%, oklch(var(--brand) / 0.12) 0%, transparent 65%),
            radial-gradient(ellipse 45% 40% at 10% 88%, oklch(var(--success) / 0.09) 0%, transparent 65%);
        pointer-events: none;
    }

    /* Fades the very top of the section to --background so it blends seamlessly with the header */
    .hero-top-fade {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 96px;
        background: linear-gradient(to bottom, oklch(var(--background)) 0%, transparent 100%);
        pointer-events: none;
        z-index: 1;
    }

    .hero-dots {
        position: absolute;
        inset: 0;
        background-image: radial-gradient(circle, oklch(var(--foreground) / 0.075) 1px, transparent 1px);
        background-size: 24px 24px;
        mask-image: radial-gradient(ellipse 80% 70% at 50% 0%, black 30%, transparent 100%);
        pointer-events: none;
    }

    .hero-glow {
        position: absolute;
        top: -15%;
        left: 50%;
        transform: translateX(-50%);
        width: 800px;
        height: 500px;
        background: radial-gradient(ellipse at center, oklch(var(--brand) / 0.08) 0%, transparent 65%);
        pointer-events: none;
    }

    /* Base (hidden) state for all animated elements */
    .hero-label,
    .hero-headline,
    .hero-sub,
    .hero-ctas,
    .hero-trust,
    .hero-preview {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s var(--ease-out), transform 0.6s var(--ease-out);
    }

    /* Visible state */
    .hero-visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
    }

    .hero-label {
        margin-bottom: 1.5rem;
    }

    .hero-headline {
        font-size: clamp(2.5rem, 7vw, 5.5rem);
        font-weight: 800;
        letter-spacing: -0.035em;
        line-height: 1.05;
        color: oklch(var(--foreground));
        margin-bottom: 1.5rem;
    }

    .hero-sub {
        font-size: clamp(1rem, 2vw, 1.25rem);
        line-height: 1.7;
        color: oklch(var(--muted-foreground));
        max-width: 36rem;
        margin: 0 auto 2rem;
    }

    .hero-ctas {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        flex-wrap: wrap;
        margin-bottom: 1rem;
    }

    .hero-trust {
        font-size: 0.75rem;
        color: oklch(var(--muted-foreground) / 0.7);
        letter-spacing: 0.02em;
        margin-bottom: 4rem;
    }

    .hero-preview {
        position: relative;
        max-width: 56rem;
        margin: 0 auto;
        box-shadow:
            0 0 0 1px oklch(var(--brand) / 0.06),
            0 8px 24px oklch(0 0 0 / 0.08),
            0 32px 80px oklch(var(--brand) / 0.07);
        border-radius: var(--radius-lg);
    }

    .hero-preview img {
        display: block;
    }

    /* Fade out the bottom of the preview into the next section */
    .hero-preview::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        height: 40%;
        background: linear-gradient(to bottom, transparent, oklch(var(--background)));
        border-radius: 0 0 var(--radius-lg) var(--radius-lg);
        pointer-events: none;
    }
</style>
