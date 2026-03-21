<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import { enabledCurrencies, defaultCurrency, currenciesNameMap, currencySymbolsMap, currencyFlagCodesMap } from '$lib/stores/currency';
	import { Currency } from '$lib/types';
	import { TriangleAlert, ChevronDown } from 'lucide-svelte';
	import { slide } from 'svelte/transition';

	import Preference from '$lib/components/Preference.svelte';

	const CURRENCY_GROUPS: { label: string; currencies: Currency[] }[] = [
		{
			label: 'Principali',
			currencies: [Currency.EUR, Currency.USD, Currency.GBP, Currency.JPY, Currency.AUD, Currency.CAD, Currency.CHF, Currency.CNY, Currency.HKD, Currency.NZD, Currency.SGD],
		},
		{
			label: 'Europa',
			currencies: [Currency.DKK, Currency.NOK, Currency.SEK, Currency.ISK, Currency.PLN, Currency.CZK, Currency.HUF, Currency.RON, Currency.BGN, Currency.RSD, Currency.HRK],
		},
		{
			label: 'Asia',
			currencies: [Currency.INR, Currency.KRW, Currency.THB, Currency.IDR, Currency.MYR, Currency.PHP, Currency.VND, Currency.TWD, Currency.PKR, Currency.BDT],
		},
		{
			label: 'Medio Oriente',
			currencies: [Currency.AED, Currency.SAR, Currency.QAR, Currency.KWD, Currency.ILS],
		},
		{
			label: 'Africa',
			currencies: [Currency.ZAR, Currency.NGN, Currency.EGP, Currency.KES, Currency.GHS, Currency.MAD, Currency.ETB, Currency.TZS],
		},
		{
			label: 'Sud America',
			currencies: [Currency.BRL, Currency.MXN, Currency.ARS, Currency.CLP, Currency.COP, Currency.PEN, Currency.UYU],
		},
	];

	// Open state per group: "Principali" open by default, rest collapsed
	let openGroups = $state<Record<string, boolean>>(
		Object.fromEntries(CURRENCY_GROUPS.map((g, i) => [g.label, i === 0]))
	);

	let username = $state('');
	let email = $state('');
	let currentPassword = $state('');
	let newPassword = $state('');

	const handleSaveChanges = () => {
		if (currentPassword !== '') {
			alert('Current password is incorrect');
			return;
		}
	};

	const handleDeleteAccount = () => {
		if (confirm('Are you sure you want to delete your account? This action cannot be undone.'))
			console.log('Deleting account...');
	};
</script>

<div class="flex flex-col gap-5 p-5 w-full items-center overflow-y-auto h-[calc(100vh-5.25rem)]">
	<!-- Profile section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-5">
			<p class="page-title">Profile</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">Manage your account details and preferences</p>
		</div>

		<div class="flex flex-col gap-4">
			<div class="form-group">
				<label for="username" class="label-base">Username</label>
				<input
					id="username"
					bind:value={username}
					class="input-base"
					placeholder="Enter your username"
				/>
			</div>

			<div class="form-group">
				<label for="email" class="label-base">Email</label>
				<input
					id="email"
					type="email"
					bind:value={email}
					class="input-base"
					placeholder="Enter your email"
				/>
			</div>

			<div class="form-group">
				<label for="current-password" class="label-base">Current Password</label>
				<input
					id="current-password"
					type="password"
					bind:value={currentPassword}
					class="input-base"
					placeholder="Enter current password"
				/>
			</div>

			<div class="form-group">
				<label for="new-password" class="label-base">New Password</label>
				<input
					id="new-password"
					type="password"
					bind:value={newPassword}
					class="input-base"
					placeholder="Enter new password"
				/>
			</div>

			<div>
				<button onclick={handleSaveChanges} class="btn-brand">
					Save Changes
				</button>
			</div>
		</div>
	</div>

	<!-- Preferences section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-5">
			<p class="page-title">Preferences</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">Customize your app experience</p>
		</div>

		<div class="flex flex-col">
			{#each $preferences as preference, index}
				<Preference {preference} {index} />
			{/each}
		</div>
	</div>

	<!-- Currencies section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-4">
			<p class="page-title">Currencies</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">Choose which currencies appear in the selector and set your default.</p>
		</div>

		<!-- Default currency picker -->
		<div class="mb-5">
			<p class="text-xs font-semibold uppercase tracking-widest mb-2.5" style="color: oklch(var(--muted-foreground)); letter-spacing: 0.08em;">Default currency</p>
			<div class="flex flex-wrap gap-2">
				{#each $enabledCurrencies as currency}
					{@const isDefault = $defaultCurrency === currency}
					{@const flagCode = currencyFlagCodesMap[currency]}
					<button
						onclick={() => defaultCurrency.set(currency)}
						class="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-[background-color,border-color] duration-150"
						style="
							background-color: {isDefault ? 'oklch(var(--brand) / 0.1)' : 'oklch(var(--surface-hover))'};
							border: 1px solid {isDefault ? 'oklch(var(--brand) / 0.4)' : 'oklch(var(--border))'};
							color: {isDefault ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'};
						"
						onmouseenter={(e) => {
							if (!isDefault) (e.currentTarget as HTMLElement).style.borderColor = 'oklch(var(--brand) / 0.25)';
						}}
						onmouseleave={(e) => {
							if (!isDefault) (e.currentTarget as HTMLElement).style.borderColor = 'oklch(var(--border))';
						}}
					>
						<img
							src="https://flagcdn.com/w160/{flagCode}.png"
							alt={currency}
							class="w-4 h-auto rounded-sm flex-shrink-0"
						/>
						<span>{currency}</span>
						{#if isDefault}
							<svg width="10" height="10" viewBox="0 0 10 10" fill="none" class="flex-shrink-0">
								<path d="M5 1L6.18 3.76L9.24 4.02L7.04 5.94L7.72 9L5 7.4L2.28 9L2.96 5.94L0.76 4.02L3.82 3.76L5 1Z" fill="oklch(var(--brand))" stroke="oklch(var(--brand))" stroke-width="0.5" stroke-linejoin="round"/>
							</svg>
						{/if}
					</button>
				{/each}
			</div>
		</div>

		<div class="h-px w-full mb-4" style="background-color: oklch(var(--border));"></div>

		<p class="text-xs font-semibold uppercase tracking-widest mb-2.5" style="color: oklch(var(--muted-foreground)); letter-spacing: 0.08em;">Enabled currencies</p>

		<div class="flex flex-col gap-1">
			{#each CURRENCY_GROUPS as group (group.label)}
				{@const enabledCount = group.currencies.filter(c => $enabledCurrencies.includes(c)).length}
				{@const isOpen = openGroups[group.label]}

				<!-- Group header -->
				<button
					onclick={() => { openGroups[group.label] = !openGroups[group.label]; }}
					class="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer text-left"
					style="background-color: {isOpen ? 'oklch(var(--surface-hover))' : 'transparent'};"
					onmouseenter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
					onmouseleave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = isOpen ? 'oklch(var(--surface-hover))' : 'transparent'; }}
				>
					<ChevronDown
						class="size-3.5 flex-shrink-0 transition-transform duration-200"
						style="color: oklch(var(--muted-foreground)); transform: rotate({isOpen ? '0deg' : '-90deg'});"
					/>
					<span style="color: oklch(var(--foreground));">{group.label}</span>
					<span class="text-xs ml-auto flex-shrink-0" style="color: oklch(var(--muted-foreground));">
						{enabledCount}/{group.currencies.length}
					</span>
				</button>

				<!-- Group grid -->
				{#if isOpen}
					<div
						transition:slide={{ duration: 180 }}
						class="grid grid-cols-2 gap-1.5 px-1 pb-1"
					>
						{#each group.currencies as currency}
							{@const isEnabled = $enabledCurrencies.includes(currency)}
							{@const flagCode = currencyFlagCodesMap[currency]}
							<button
								onclick={() => enabledCurrencies.toggle(currency)}
								class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm cursor-pointer"
								style="
									background-color: {isEnabled ? 'oklch(var(--brand) / 0.07)' : 'oklch(var(--surface-hover))'};
									border: 1px solid {isEnabled ? 'oklch(var(--brand) / 0.3)' : 'transparent'};
								"
								onmouseenter={(e) => {
									(e.currentTarget as HTMLElement).style.backgroundColor = isEnabled
										? 'oklch(var(--brand) / 0.11)'
										: 'oklch(var(--surface-hover))';
								}}
								onmouseleave={(e) => {
									(e.currentTarget as HTMLElement).style.backgroundColor = isEnabled
										? 'oklch(var(--brand) / 0.07)'
										: 'oklch(var(--surface-hover))';
								}}
							>
								<img
									src="https://flagcdn.com/w160/{flagCode}.png"
									alt={currency}
									class="w-5 h-auto rounded-sm flex-shrink-0"
								/>
								<span class="flex-1 min-w-0">
									<span class="block font-medium" style="color: {isEnabled ? 'oklch(var(--brand))' : 'oklch(var(--foreground))'};">
										{currency} <span class="font-normal" style="color: oklch(var(--muted-foreground));">{currencySymbolsMap[currency]}</span>
									</span>
									<span class="block text-xs truncate" style="color: oklch(var(--muted-foreground));">{currenciesNameMap[currency]}</span>
								</span>
								<span
									class="size-4 rounded-full flex-shrink-0 flex items-center justify-center"
									style="background-color: {isEnabled ? 'oklch(var(--brand))' : 'oklch(var(--border))'};"
								>
									{#if isEnabled}
										<svg width="8" height="6" viewBox="0 0 8 6" fill="none">
											<path d="M1 3L3 5L7 1" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
										</svg>
									{/if}
								</span>
							</button>
						{/each}
					</div>
				{/if}
			{/each}
		</div>
	</div>

	<!-- Danger zone section -->
	<div class="card-padded w-full max-w-2xl" style="border-color: oklch(var(--danger) / 0.4);">
		<div class="mb-5">
			<div class="flex flex-row gap-2 items-center mb-1">
				<TriangleAlert class="size-5" style="color: oklch(var(--danger));" aria-hidden="true" />
				<p class="page-title">Account</p>
			</div>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">Logout or delete your account</p>
		</div>

		<div class="flex flex-row gap-3">
			<a
				href="/auth/signout"
				class="btn-danger flex-1 text-center"
			>
				Logout
			</a>

			<button
				onclick={handleDeleteAccount}
				class="btn-secondary flex-1"
				style="color: oklch(var(--danger)); border-color: oklch(var(--danger) / 0.4);"
			>
				Delete Account
			</button>
		</div>
	</div>
</div>
