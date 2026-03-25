<script lang="ts">
	import { supabase } from '$lib/supabase';
	import { goto } from '$app/navigation';
	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToRegister, isInstantTransition }: { isOpen: boolean; onClose: () => void; onSwitchToRegister: () => void; isInstantTransition: boolean } = $props();

	let email: string = $state('');
	let password: string = $state('');
	let loading: boolean = $state(false);
	let error: string | null = $state(null);
	let isNavigating: boolean = $state(false);
	let showPassword: boolean = $state(false);

	$effect(() => {
		if (!isOpen) {
			email = '';
			password = '';
			error = null;
			loading = false;
			showPassword = false;
		}
	});

	const handleLogin = async (event: Event) => {
		if (isNavigating) return;
		event.preventDefault();
		loading = true;
		error = null;

		if (!supabase) return;

		try {
			const { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password });

			if (signInError) {
				error = signInError.message;
				if (error.includes('Invalid login')) error = 'Invalid email or password';
			} else {
				isNavigating = true;
				await new Promise(resolve => setTimeout(resolve, 500));
				await goto('/private/dashboard');
			}
		} catch (err: unknown) {
			error = (err as Error).message;
			console.error(err);
		} finally {
			loading = false;
			isNavigating = false;
		}
	};
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={true} title="Sign in to FinTrack" dialogClass="w-full max-w-3xl mx-4">
	<div class="auth-shell">
		<!-- Brand panel -->
		<div class="brand-panel" aria-hidden="true">
			<div class="brand-glow"></div>

			<svg class="brand-grid" viewBox="0 0 240 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
				{#each Array(7) as _, col}
					{#each Array(10) as _, row}
						<circle cx={col * 40 + 20} cy={row * 40 + 20} r="1.5" class="grid-dot" />
					{/each}
				{/each}
				<circle cx="120" cy="180" r="88" class="grid-ring" stroke-width="1" fill="none" />
				<circle cx="120" cy="180" r="138" class="grid-ring" stroke-width="1" fill="none" opacity="0.5" />
			</svg>

			<div class="brand-logo">
				<div class="brand-logo-mark">
					<img src="/icon cropped.png" alt="" class="brand-icon" />
				</div>
				<span class="brand-wordmark">Fin<span class="brand-wordmark-accent">Track</span></span>
			</div>

			<div class="brand-copy">
				<p class="brand-headline">Good to see<br />you again.</p>
				<p class="brand-sub">Your finances are waiting — pick up right where you left off.</p>
			</div>

			<ul class="brand-features">
				{#each [
					{ text: 'All your accounts in one clear view' },
					{ text: 'Budgets and spending tracked automatically' },
					{ text: 'Beautiful charts that actually make sense' },
				] as feat}
					<li class="brand-feature">
						<span class="brand-feature-dot" aria-hidden="true"></span>
						<span>{feat.text}</span>
					</li>
				{/each}
			</ul>

			<div class="brand-trust">
				<svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
					<path d="M6.5 1L8.1 4.4L12 5L9.25 7.65L9.9 11.5L6.5 9.75L3.1 11.5L3.75 7.65L1 5L4.9 4.4L6.5 1Z" fill="currentColor" opacity="0.7"/>
				</svg>
				Trusted by thousands of users
			</div>
		</div>

		<!-- Form panel -->
		<div class="form-panel">
			<div class="form-inner">
				<div class="form-header">
					<p class="form-title">Welcome back</p>
					<p class="form-subtitle">Sign in to your FinTrack account</p>
				</div>

				<form onsubmit={handleLogin} class="form-body" novalidate>
					{#if error}
						<div class="auth-error" role="alert">
							<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
								<circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5"/>
								<path d="M7 4v3M7 9.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
							</svg>
							{error}
						</div>
					{/if}

					<div class="field">
						<label for="login-email" class="field-label">Email address</label>
						<input
							type="email"
							id="login-email"
							bind:value={email}
							placeholder="you@example.com"
							class="field-input"
							disabled={loading}
							required
							autocomplete="email"
						/>
					</div>

					<div class="field">
						<div class="field-label-row">
							<label for="login-password" class="field-label">Password</label>
							<button type="button" class="forgot-link" tabindex="-1">Forgot password?</button>
						</div>
						<div class="field-input-wrap">
							<input
								type={showPassword ? 'text' : 'password'}
								id="login-password"
								bind:value={password}
								placeholder="••••••••"
								class="field-input field-input--with-action"
								disabled={loading}
								required
								autocomplete="current-password"
							/>
							<button
								type="button"
								class="field-eye"
								onclick={() => showPassword = !showPassword}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
							>
								{#if showPassword}
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
										<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
										<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
										<line x1="1" y1="1" x2="23" y2="23"/>
									</svg>
								{:else}
									<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
										<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
										<circle cx="12" cy="12" r="3"/>
									</svg>
								{/if}
							</button>
						</div>
					</div>

					<button type="submit" class="submit-btn" disabled={loading || isNavigating}>
						{#if loading || isNavigating}
							<span class="spinner" aria-hidden="true"></span>
							Signing in…
						{:else}
							Sign in
							<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
								<path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						{/if}
					</button>

					<p class="switch-text">
						Don't have an account?
						<button type="button" class="switch-link" onclick={onSwitchToRegister} disabled={loading}>
							Create one
						</button>
					</p>
				</form>
			</div>
		</div>
	</div>
</Modal>

<style>
	/* ── Shell ── */
	.auth-shell {
		display: flex;
		border-radius: var(--radius-lg);
		overflow: hidden;
		background-color: oklch(var(--card));
		box-shadow:
			0 24px 64px oklch(0 0 0 / 0.14),
			0 4px 12px oklch(0 0 0 / 0.08),
			0 0 0 1px oklch(var(--border));
	}

	/* ── Brand panel — uses theme background, always slightly set back from card ── */
	.brand-panel {
		position: relative;
		width: 42%;
		flex-shrink: 0;
		background-color: oklch(var(--background));
		border-right: 1px solid oklch(var(--border));
		padding: 2rem 1.75rem;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		overflow: hidden;
	}

	.brand-glow {
		position: absolute;
		top: -80px;
		right: -80px;
		width: 240px;
		height: 240px;
		background: radial-gradient(circle, oklch(var(--brand) / 0.10) 0%, transparent 65%);
		pointer-events: none;
	}

	.brand-grid {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

	/* SVG elements adapt to theme via CSS */
	.grid-dot {
		fill: oklch(var(--brand));
		opacity: 0.09;
	}

	.grid-ring {
		stroke: oklch(var(--brand));
		opacity: 0.08;
	}

	/* ── Logo ── */
	.brand-logo {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		z-index: 1;
	}

	.brand-logo-mark {
		width: 32px;
		height: 32px;
		border-radius: 8px;
		overflow: hidden;
		flex-shrink: 0;
	}

	.brand-icon {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.brand-wordmark {
		font-size: 1.125rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: oklch(var(--foreground));
	}

	.brand-wordmark-accent {
		color: oklch(var(--brand));
	}

	/* ── Copy ── */
	.brand-copy {
		position: relative;
		z-index: 1;
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-top: 0.25rem;
	}

	.brand-headline {
		font-size: 1.375rem;
		font-weight: 700;
		line-height: 1.25;
		letter-spacing: -0.025em;
		color: oklch(var(--foreground));
	}

	.brand-sub {
		font-size: 0.8rem;
		line-height: 1.6;
		color: oklch(var(--muted-foreground));
	}

	/* ── Feature list ── */
	.brand-features {
		position: relative;
		z-index: 1;
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.brand-feature {
		display: flex;
		align-items: flex-start;
		gap: 0.625rem;
		font-size: 0.79rem;
		line-height: 1.45;
		color: oklch(var(--muted-foreground));
	}

	.brand-feature-dot {
		margin-top: 0.35em;
		flex-shrink: 0;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background-color: oklch(var(--brand));
		opacity: 0.8;
	}

	/* ── Trust line ── */
	.brand-trust {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.72rem;
		color: oklch(var(--muted-foreground));
		padding-top: 1rem;
		border-top: 1px solid oklch(var(--border));
	}

	.brand-trust svg {
		color: oklch(var(--brand));
		flex-shrink: 0;
	}

	/* ── Form panel ── */
	.form-panel {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2.25rem 2rem;
		min-width: 0;
		background-color: oklch(var(--card));
	}

	.form-inner {
		width: 100%;
		max-width: 320px;
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
	}

	.form-header {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.form-title {
		font-size: 1.375rem;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: oklch(var(--foreground));
	}

	.form-subtitle {
		font-size: 0.8125rem;
		color: oklch(var(--muted-foreground));
	}

	.form-body {
		display: flex;
		flex-direction: column;
		gap: 1.125rem;
	}

	/* ── Error ── */
	.auth-error {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.625rem 0.75rem;
		border-radius: 8px;
		font-size: 0.8rem;
		background-color: oklch(var(--danger-bg));
		color: oklch(var(--danger-foreground));
		border: 1px solid oklch(var(--danger) / 0.25);
	}

	/* ── Fields ── */
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.field-label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.field-label {
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		color: oklch(var(--foreground));
	}

	.field-input {
		width: 100%;
		padding: 0.625rem 0.875rem;
		border-radius: 8px;
		font-size: 0.875rem;
		background-color: oklch(var(--input));
		border: 1.5px solid oklch(var(--border));
		color: oklch(var(--foreground));
		transition:
			border-color 160ms cubic-bezier(0.4, 0, 0.2, 1),
			box-shadow 160ms cubic-bezier(0.4, 0, 0.2, 1);
		outline: none;
	}

	.field-input::placeholder {
		color: oklch(var(--muted-foreground) / 0.6);
	}

	.field-input:focus {
		border-color: oklch(var(--brand));
		box-shadow: 0 0 0 3px oklch(var(--brand) / 0.15);
	}

	.field-input:disabled {
		opacity: 0.55;
		cursor: not-allowed;
	}

	.field-input-wrap {
		position: relative;
	}

	.field-input--with-action {
		padding-right: 2.5rem;
	}

	.field-eye {
		position: absolute;
		right: 0.625rem;
		top: 50%;
		transform: translateY(-50%);
		color: oklch(var(--muted-foreground));
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0.125rem;
		border-radius: 4px;
		background: none;
		border: none;
		transition: color 160ms ease;
	}

	.field-eye:hover {
		color: oklch(var(--foreground));
	}

	.forgot-link {
		font-size: 0.72rem;
		font-weight: 500;
		color: oklch(var(--brand));
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
		transition: opacity 120ms ease;
	}

	.forgot-link:hover {
		opacity: 0.7;
	}

	/* ── Submit ── */
	.submit-btn {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.7rem 1.25rem;
		border-radius: 8px;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.01em;
		background-color: oklch(var(--brand));
		color: #fff;
		cursor: pointer;
		border: none;
		margin-top: 0.25rem;
		transition:
			opacity 160ms ease,
			transform 120ms ease,
			box-shadow 160ms ease;
		box-shadow: 0 2px 8px oklch(var(--brand) / 0.30);
	}

	.submit-btn:hover:not(:disabled) {
		opacity: 0.9;
		box-shadow: 0 4px 16px oklch(var(--brand) / 0.38);
	}

	.submit-btn:active:not(:disabled) {
		transform: scale(0.985);
	}

	.submit-btn:disabled {
		background-color: oklch(var(--muted));
		color: oklch(var(--muted-foreground));
		cursor: not-allowed;
		box-shadow: none;
	}

	/* ── Spinner ── */
	.spinner {
		display: inline-block;
		width: 14px;
		height: 14px;
		border: 2px solid oklch(1 0 0 / 0.3);
		border-top-color: #fff;
		border-radius: 50%;
		animation: spin 0.65s linear infinite;
		flex-shrink: 0;
	}

	@keyframes spin {
		to { transform: rotate(360deg); }
	}

	/* ── Switch ── */
	.switch-text {
		text-align: center;
		font-size: 0.8rem;
		color: oklch(var(--muted-foreground));
	}

	.switch-link {
		font-weight: 600;
		color: oklch(var(--brand));
		background: none;
		border: none;
		cursor: pointer;
		padding: 0;
		font-size: inherit;
		transition: opacity 120ms ease;
	}

	.switch-link:hover {
		opacity: 0.7;
	}

	/* ── Mobile ── */
	@media (max-width: 560px) {
		.brand-panel { display: none; }
		.form-panel { padding: 2rem 1.5rem; }
		.auth-shell { display: block; }
	}
</style>
