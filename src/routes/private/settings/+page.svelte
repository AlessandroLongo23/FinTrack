<script lang="ts">
	import { preferences } from '$lib/stores/preferences';
	import { TriangleAlert } from 'lucide-svelte';

	import Preference from '$lib/components/Preference.svelte';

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
