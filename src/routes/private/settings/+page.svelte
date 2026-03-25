<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import { enabledCurrencies, defaultCurrency, currenciesNameMap, currencySymbolsMap, currencyFlagCodesMap } from '$lib/stores/currency';
	import { iconStyle, ICON_STYLES } from '$lib/stores/iconStyle';
	import { Currency } from '$lib/types';
	import { TriangleAlert, ChevronDown } from 'lucide-svelte';
	import { slide } from 'svelte/transition';
	import Icon from '@iconify/svelte';

	import Preference from '$lib/components/Preference.svelte';
	import { t } from '$lib/i18n';

	// Preview icon for the style picker (one well-known icon shown in each style)
	const PREVIEW_ICON = 'solar:wallet';

	type CurrencyGroupKey = 'main' | 'europe' | 'asia' | 'middleEast' | 'africa' | 'southAmerica';

	const CURRENCY_GROUPS: { key: CurrencyGroupKey; currencies: Currency[] }[] = [
		{
			key: 'main',
			currencies: [Currency.EUR, Currency.USD, Currency.GBP, Currency.JPY, Currency.AUD, Currency.CAD, Currency.CHF, Currency.CNY, Currency.HKD, Currency.NZD, Currency.SGD],
		},
		{
			key: 'europe',
			currencies: [Currency.DKK, Currency.NOK, Currency.SEK, Currency.ISK, Currency.PLN, Currency.CZK, Currency.HUF, Currency.RON, Currency.BGN, Currency.RSD, Currency.HRK],
		},
		{
			key: 'asia',
			currencies: [Currency.INR, Currency.KRW, Currency.THB, Currency.IDR, Currency.MYR, Currency.PHP, Currency.VND, Currency.TWD, Currency.PKR, Currency.BDT],
		},
		{
			key: 'middleEast',
			currencies: [Currency.AED, Currency.SAR, Currency.QAR, Currency.KWD, Currency.ILS],
		},
		{
			key: 'africa',
			currencies: [Currency.ZAR, Currency.NGN, Currency.EGP, Currency.KES, Currency.GHS, Currency.MAD, Currency.ETB, Currency.TZS],
		},
		{
			key: 'southAmerica',
			currencies: [Currency.BRL, Currency.MXN, Currency.ARS, Currency.CLP, Currency.COP, Currency.PEN, Currency.UYU],
		},
	];

	// Open state per group: first group open by default, rest collapsed
	let openGroups = $state<Record<string, boolean>>(
		Object.fromEntries(CURRENCY_GROUPS.map((g, i) => [g.key, i === 0]))
	);

	let username = $state('');
	let email = $state('');
	let currentPassword = $state('');
	let newPassword = $state('');

	const handleSaveChanges = () => {
		if (currentPassword !== '') {
			alert(t('settings.incorrectPassword'));
			return;
		}
	};

	const handleDeleteAccount = () => {
		if (confirm(t('settings.deleteAccountConfirm')))
			console.log('Deleting account...');
	};
</script>

<div class="flex flex-col gap-5 p-5 w-full items-center overflow-y-auto h-[calc(100vh-5.25rem)]">
	<!-- Profile section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-5">
			<p class="page-title">{t('settings.profile')}</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('settings.manageAccountDetails')}</p>
		</div>

		<div class="flex flex-col gap-4">
			<div class="form-group">
				<label for="username" class="label-base">{t('settings.username')}</label>
				<input
					id="username"
					bind:value={username}
					class="input-base"
					placeholder={t('settings.enterUsername')}
				/>
			</div>

			<div class="form-group">
				<label for="email" class="label-base">{t('settings.email')}</label>
				<input
					id="email"
					type="email"
					bind:value={email}
					class="input-base"
					placeholder={t('settings.enterEmail')}
				/>
			</div>

			<div class="form-group">
				<label for="current-password" class="label-base">{t('settings.currentPassword')}</label>
				<input
					id="current-password"
					type="password"
					bind:value={currentPassword}
					class="input-base"
					placeholder={t('settings.enterCurrentPassword')}
				/>
			</div>

			<div class="form-group">
				<label for="new-password" class="label-base">{t('settings.newPassword')}</label>
				<input
					id="new-password"
					type="password"
					bind:value={newPassword}
					class="input-base"
					placeholder={t('settings.enterNewPassword')}
				/>
			</div>

			<div>
				<button onclick={handleSaveChanges} class="btn-brand">
					{t('settings.saveChanges')}
				</button>
			</div>
		</div>
	</div>

	<!-- Preferences section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-5">
			<p class="page-title">{t('settings.preferences')}</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('settings.customizeExperience')}</p>
		</div>

		<div class="flex flex-col">
			{#each $preferences as preference, index}
				<Preference {preference} {index} />
			{/each}
		</div>
	</div>

	<!-- Icon Style section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-4">
			<p class="page-title">{t('settings.iconStyle')}</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('settings.iconStyleDescription')}</p>
		</div>

		<div class="flex gap-3">
			{#each ICON_STYLES as opt (opt.value)}
				{@const isSelected = $iconStyle === opt.value}
				<button
					type="button"
					onclick={() => iconStyle.set(opt.value)}
					class="flex flex-col items-center gap-2 flex-1 py-3 rounded-xl transition-[background-color,box-shadow] duration-150"
					style="
						background: {isSelected ? 'color-mix(in oklch, oklch(var(--brand)) 10%, oklch(var(--surface-hover)))' : 'oklch(var(--surface-hover))'};
						box-shadow: {isSelected ? 'inset 0 0 0 2px oklch(var(--brand))' : 'inset 0 0 0 1px oklch(var(--border))'};
					"
					aria-pressed={isSelected}
					aria-label="{opt.label} icon style"
				>
					<span
						class="flex items-center justify-center size-10 rounded-xl"
						style="
							background: {isSelected ? 'color-mix(in oklch, oklch(var(--brand)) 12%, transparent)' : 'oklch(var(--card))'};
							color: {isSelected ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground))'};
						"
					>
						<Icon icon="{PREVIEW_ICON}-{opt.value}" width={22} height={22} />
					</span>
					<span
						class="text-xs font-medium"
						style="color: {isSelected ? 'oklch(var(--brand))' : 'oklch(var(--muted-foreground))'};"
					>
						{opt.label}
					</span>
				</button>
			{/each}
		</div>
	</div>

	<!-- Currencies section -->
	<div class="card-padded w-full max-w-2xl">
		<div class="mb-4">
			<p class="page-title">{t('settings.currencies')}</p>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('settings.chooseCurrencies')}</p>
		</div>

		<!-- Default currency picker -->
		<div class="mb-5">
			<p class="text-xs font-semibold uppercase tracking-widest mb-2.5" style="color: oklch(var(--muted-foreground)); letter-spacing: 0.08em;">{t('settings.defaultCurrency')}</p>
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

		<p class="text-xs font-semibold uppercase tracking-widest mb-2.5" style="color: oklch(var(--muted-foreground)); letter-spacing: 0.08em;">{t('settings.enabledCurrencies')}</p>

		<div class="flex flex-col gap-1">
			{#each CURRENCY_GROUPS as group (group.key)}
				{@const enabledCount = group.currencies.filter(c => $enabledCurrencies.includes(c)).length}
				{@const isOpen = openGroups[group.key]}

				<!-- Group header -->
				<button
					onclick={() => { openGroups[group.key] = !openGroups[group.key]; }}
					class="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer text-left"
					style="background-color: {isOpen ? 'oklch(var(--surface-hover))' : 'transparent'};"
					onmouseenter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'oklch(var(--surface-hover))'; }}
					onmouseleave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = isOpen ? 'oklch(var(--surface-hover))' : 'transparent'; }}
				>
					<ChevronDown
						class="size-3.5 flex-shrink-0 transition-transform duration-200"
						style="color: oklch(var(--muted-foreground)); transform: rotate({isOpen ? '0deg' : '-90deg'});"
					/>
					<span style="color: oklch(var(--foreground));">{t(`settings.currencyGroups.${group.key}`)}</span>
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
				<p class="page-title">{t('settings.account')}</p>
			</div>
			<p class="text-sm" style="color: oklch(var(--muted-foreground));">{t('settings.logoutOrDelete')}</p>
		</div>

		<div class="flex flex-row gap-3">
			<a
				href="/auth/signout"
				class="btn-danger flex-1 text-center"
			>
				{t('settings.logout')}
			</a>

			<button
				onclick={handleDeleteAccount}
				class="btn-secondary flex-1"
				style="color: oklch(var(--danger)); border-color: oklch(var(--danger) / 0.4);"
			>
				{t('settings.deleteAccount')}
			</button>
		</div>
	</div>
</div>
