<script lang="ts">
	import { supabase } from '$lib/supabase';
	import Modal from '$lib/components/Modal.svelte';

	let { isOpen, onClose, onSwitchToLogin, isInstantTransition }: { isOpen: boolean; onClose: () => void; onSwitchToLogin: () => void; isInstantTransition: boolean } = $props();

	let accountCreated = $state(false);
	let confirmPassword = $state('');
	let loading = $state(false);
	let password = $state('');
	let errorMsg = $state('');
	let email = $state('');
	let showPassword = $state(false);
	let showConfirm = $state(false);

	$effect(() => {
		if (!isOpen) {
			accountCreated = false;
			confirmPassword = '';
			loading = false;
			password = '';
			errorMsg = '';
			email = '';
			showPassword = false;
			showConfirm = false;
		}
	});

	const passwordStrength = $derived.by(() => {
		if (!password) return 0;
		let s = 0;
		if (password.length >= 8) s++;
		if (/[A-Z]/.test(password)) s++;
		if (/[0-9]/.test(password)) s++;
		if (/[^A-Za-z0-9]/.test(password)) s++;
		return s;
	});

	const strengthLabel = $derived(
		passwordStrength === 0 ? '' :
		passwordStrength === 1 ? 'Weak' :
		passwordStrength === 2 ? 'Fair' :
		passwordStrength === 3 ? 'Good' : 'Strong'
	);

	const strengthColor = $derived(
		passwordStrength <= 1 ? 'oklch(0.577 0.220 28)' :
		passwordStrength === 2 ? 'oklch(0.70 0.18 55)' :
		passwordStrength === 3 ? 'oklch(0.72 0.17 100)' : 'oklch(0.702 0.167 162)'
	);

	const handleRegister = async (e: Event) => {
		e.preventDefault();
		loading = true;
		errorMsg = '';

		if (password !== confirmPassword) {
			errorMsg = "Passwords don't match";
			loading = false;
			return;
		}

		if (!supabase) return;

		try {
			const { data: existingUser } = await supabase
				.from('users')
				.select('id')
				.eq('email', email)
				.single();

			if (existingUser) throw new Error('An account with this email already exists');

			const { data, error } = await supabase.auth.signUp({
				email,
				password,
				options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
			});

			if (error) throw error;
			if (data.user) accountCreated = true;
		} catch (error: unknown) {
			errorMsg = (error as Error).message;
			console.error(error);
		} finally {
			loading = false;
		}
	};
</script>

<Modal {isOpen} {onClose} {isInstantTransition} closeOnOutsideClick={true} title="Create an account" dialogClass="w-full max-w-3xl mx-4">
	<div class="auth-shell">
		<!-- Brand panel -->
		<div class="brand-panel" aria-hidden="true">
			<div class="brand-glow"></div>

			<svg class="brand-grid" viewBox="0 0 240 460" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
				{#each Array(7) as _, col}
					{#each Array(13) as _, row}
						<circle cx={col * 40 + 20} cy={row * 40 + 20} r="1.5" class="grid-dot" />
					{/each}
				{/each}
				<circle cx="120" cy="230" r="90" class="grid-ring" stroke-width="1" fill="none" />
				<circle cx="120" cy="230" r="145" class="grid-ring" stroke-width="1" fill="none" opacity="0.5" />
			</svg>

			<div class="brand-logo">
				<div class="brand-logo-mark">
					<img src="/icon cropped.png" alt="" class="brand-icon" />
				</div>
				<span class="brand-wordmark">Fin<span class="brand-wordmark-accent">Track</span></span>
			</div>

			<div class="brand-copy">
				<p class="brand-headline">Start your financial journey today.</p>
				<p class="brand-sub">Join thousands tracking their money smarter, not harder.</p>
			</div>

			<ul class="brand-features">
				{#each [
					{ text: 'Connect all your accounts in one view' },
					{ text: 'Set budgets and track every category' },
					{ text: 'Spot trends with beautiful charts' },
				] as feat}
					<li class="brand-feature">
						<span class="brand-feature-dot" aria-hidden="true"></span>
						<span>{feat.text}</span>
					</li>
				{/each}
			</ul>

			<div class="brand-pricing">
				<div class="pricing-label">Free to get started</div>
				<div class="pricing-value">€0 <span class="pricing-period">/ month</span></div>
				<div class="pricing-note">No credit card required</div>
			</div>
		</div>

		<!-- Form panel -->
		<div class="form-panel">
			<div class="form-inner">
				{#if accountCreated}
					<div class="success-state">
						<div class="success-icon-wrap">
							<svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
								<path d="M5 13.5l5.5 5.5 10.5-11" stroke="oklch(var(--brand))" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
							</svg>
						</div>
						<p class="success-title">Account created!</p>
						<p class="success-body">We've sent a verification link to <strong>{email}</strong>. Check your inbox to activate your account.</p>
						<button type="button" class="submit-btn" onclick={onSwitchToLogin}>
							Back to sign in
						</button>
					</div>
				{:else}
					<div class="form-header">
						<p class="form-title">Create account</p>
						<p class="form-subtitle">Free forever. No credit card needed.</p>
					</div>

					<form onsubmit={handleRegister} class="form-body" novalidate>
						{#if errorMsg}
							<div class="auth-error" role="alert">
								<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
									<circle cx="7" cy="7" r="6" stroke="currentColor" stroke-width="1.5"/>
									<path d="M7 4v3M7 9.5v.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
								</svg>
								{errorMsg}
							</div>
						{/if}

						<div class="field">
							<label for="reg-email" class="field-label">Email address</label>
							<input
								type="email"
								id="reg-email"
								bind:value={email}
								placeholder="you@example.com"
								class="field-input"
								disabled={loading}
								required
								autocomplete="email"
							/>
						</div>

						<div class="field">
							<label for="reg-password" class="field-label">Password</label>
							<div class="field-input-wrap">
								<input
									type={showPassword ? 'text' : 'password'}
									id="reg-password"
									bind:value={password}
									placeholder="Min. 8 characters"
									class="field-input field-input--with-action"
									disabled={loading}
									required
									autocomplete="new-password"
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

							{#if password.length > 0}
								<div class="strength-wrap">
									<div class="strength-bars">
										{#each Array(4) as _, i}
											<div
												class="strength-bar"
												style="background-color: {i < passwordStrength ? strengthColor : 'oklch(var(--border))'};"
											></div>
										{/each}
									</div>
									{#if strengthLabel}
										<span class="strength-label" style="color: {strengthColor};">{strengthLabel}</span>
									{/if}
								</div>
							{/if}
						</div>

						<div class="field">
							<label for="reg-confirm" class="field-label">Confirm password</label>
							<div class="field-input-wrap">
								<input
									type={showConfirm ? 'text' : 'password'}
									id="reg-confirm"
									bind:value={confirmPassword}
									placeholder="••••••••"
									class="field-input field-input--with-action"
									class:field-input--mismatch={confirmPassword.length > 0 && confirmPassword !== password}
									disabled={loading}
									required
									autocomplete="new-password"
								/>
								<button
									type="button"
									class="field-eye"
									onclick={() => showConfirm = !showConfirm}
									aria-label={showConfirm ? 'Hide password' : 'Show password'}
								>
									{#if showConfirm}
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
							{#if confirmPassword.length > 0 && confirmPassword !== password}
								<p class="field-hint-error">Passwords don't match</p>
							{/if}
						</div>

						<button type="submit" class="submit-btn" disabled={loading}>
							{#if loading}
								<span class="spinner" aria-hidden="true"></span>
								Creating account…
							{:else}
								Create account
								<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
									<path d="M2 7h10M8 3l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
								</svg>
							{/if}
						</button>

						<p class="switch-text">
							Already have an account?
							<button type="button" class="switch-link" onclick={onSwitchToLogin} disabled={loading}>
								Sign in
							</button>
						</p>
					</form>
				{/if}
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

	/* ── Brand panel — theme-adaptive ── */
	.brand-panel {
		position: relative;
		width: 42%;
		flex-shrink: 0;
		background-color: oklch(var(--background));
		border-right: 1px solid oklch(var(--border));
		padding: 2rem 1.75rem;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		overflow: hidden;
	}

	.brand-glow {
		position: absolute;
		bottom: -80px;
		left: -60px;
		width: 240px;
		height: 240px;
		background: radial-gradient(circle, oklch(var(--brand) / 0.09) 0%, transparent 65%);
		pointer-events: none;
	}

	.brand-grid {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}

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
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.brand-headline {
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.3;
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
		flex: 1;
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

	/* ── Pricing card ── */
	.brand-pricing {
		position: relative;
		z-index: 1;
		padding: 0.875rem 1rem;
		border-radius: 10px;
		border: 1px solid oklch(var(--border));
		background-color: oklch(var(--card));
	}

	.pricing-label {
		font-size: 0.65rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: oklch(var(--muted-foreground));
		margin-bottom: 0.2rem;
	}

	.pricing-value {
		font-size: 1.25rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: oklch(var(--foreground));
	}

	.pricing-period {
		font-size: 0.8rem;
		font-weight: 400;
		color: oklch(var(--muted-foreground));
	}

	.pricing-note {
		font-size: 0.7rem;
		color: oklch(var(--muted-foreground));
		margin-top: 0.15rem;
	}

	/* ── Form panel ── */
	.form-panel {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem 2rem;
		min-width: 0;
		background-color: oklch(var(--card));
	}

	.form-inner {
		width: 100%;
		max-width: 320px;
	}

	/* ── Success state ── */
	.success-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: 0.875rem;
		padding: 1rem 0;
	}

	.success-icon-wrap {
		width: 56px;
		height: 56px;
		border-radius: 50%;
		background: oklch(var(--brand) / 0.08);
		border: 1px solid oklch(var(--brand) / 0.2);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.success-title {
		font-size: 1.25rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		color: oklch(var(--foreground));
	}

	.success-body {
		font-size: 0.8rem;
		line-height: 1.6;
		color: oklch(var(--muted-foreground));
		max-width: 260px;
	}

	.success-body strong {
		color: oklch(var(--foreground));
		font-weight: 600;
	}

	/* ── Form header ── */
	.form-header {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin-bottom: 1.5rem;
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
		gap: 1rem;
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

	.field-input--mismatch {
		border-color: oklch(var(--danger));
	}

	.field-input--mismatch:focus {
		box-shadow: 0 0 0 3px oklch(var(--danger) / 0.15);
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

	.field-hint-error {
		font-size: 0.72rem;
		color: oklch(var(--danger-foreground));
	}

	/* ── Password strength ── */
	.strength-wrap {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-top: 0.25rem;
	}

	.strength-bars {
		display: flex;
		gap: 3px;
		flex: 1;
	}

	.strength-bar {
		flex: 1;
		height: 3px;
		border-radius: 100px;
		transition: background-color 220ms ease;
	}

	.strength-label {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		min-width: 36px;
		text-align: right;
		transition: color 220ms ease;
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
