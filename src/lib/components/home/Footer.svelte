<footer class="border-t border-border bg-background">
    <div class="container mx-auto px-4 md:px-6 py-12 md:py-16">

        <!-- Top row: logo/tagline + link columns -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

            <!-- Brand column -->
            <div class="md:col-span-1">
                <div class="flex items-center gap-2.5 mb-3">
                    <img
                        src="/icon cropped.png"
                        alt="FinTrack logo"
                        class="h-7 w-7 rounded-lg object-cover"
                    />
                    <span class="text-lg font-bold tracking-tight">
                        <span class="text-foreground">Fin</span><span class="text-brand">Track</span>
                    </span>
                </div>
                <p class="text-sm text-muted-foreground leading-relaxed">
                    Personal finance made clear.
                </p>
            </div>

            <!-- Features column -->
            <div>
                <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Features</p>
                <ul class="flex flex-col gap-2.5">
                    <li><a href="#features" class="footer-link">Category Tracking</a></li>
                    <li><a href="#features" class="footer-link">Shared Accounts</a></li>
                    <li><a href="#features" class="footer-link">Subscriptions</a></li>
                    <li><a href="#budgeting" class="footer-link">Budgeting</a></li>
                </ul>
            </div>

            <!-- Company column -->
            <div>
                <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Company</p>
                <ul class="flex flex-col gap-2.5">
                    <li><a href="#reviews" class="footer-link">Reviews</a></li>
                    <li><a href="/" class="footer-link">About</a></li>
                </ul>
            </div>

            <!-- Legal column -->
            <div>
                <p class="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4">Legal</p>
                <ul class="flex flex-col gap-2.5">
                    <li><a href="/terms" class="footer-link">Terms of Service</a></li>
                    <li><a href="/privacy" class="footer-link">Privacy Policy</a></li>
                </ul>
            </div>

        </div>

        <!-- Bottom row: copyright -->
        <div class="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p class="text-xs text-muted-foreground">© 2026 FinTrack. All rights reserved.</p>
            <p class="text-xs text-muted-foreground/60">Built with care for your finances.</p>
        </div>

    </div>
</footer>

<style>
    .footer-link {
        font-size: 0.875rem;
        color: oklch(var(--muted-foreground));
        transition: color var(--duration-base) var(--ease-standard);
        text-decoration: none;
    }
    .footer-link:hover {
        color: oklch(var(--foreground));
    }
</style>
