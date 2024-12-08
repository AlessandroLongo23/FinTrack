<script>
	import ThemeToggle from '$lib/components/ThemeToggle.svelte'
	import Preference from '$lib/components/Preference.svelte'
	import { preferences } from '$lib/stores/preferences.svelte.js'
	import { user } from '$lib/stores/user.svelte.js'

	let username = $state($user.name);
	let email = $state($user.email);
	let currentPassword = $state("");
	let newPassword = $state("");
  
	function handleSaveChanges() {
		if (currentPassword !== $user.password) {
			alert("Current password is incorrect");
			return;
		}

		$user.update(user => ({
			...user,
			name: username,
			email: email,
			password: newPassword
		}));
	}
  
	function handleLogout() {
		console.log("Logging out...");
	}
  
	function handleDeleteAccount() {
		if (confirm("Are you sure you want to delete your account? This action cannot be undone."))
			console.log("Deleting account...");
	}
</script>
  
<div class="flex flex-col size-full w-full h-screen p-2 dark:bg-zinc-950 bg-zinc-50">
    <div class="flex flex-row justify-between items-center px-4 pt-5 pb-3 mx-4">
        <h2 class="text-zinc-900 dark:text-zinc-50 text-3xl font-bold">Settings</h2>
        <ThemeToggle />
    </div>

	<div class="flex flex-col gap-8 p-8 w-full items-center">
		<div class="dark:bg-zinc-925 bg-zinc-100 border dark:border-zinc-900 border-zinc-200 rounded-lg shadow-lg overflow-hidden w-1/2 p-6">
			<h2 class="text-2xl font-bold mb-2">Profile</h2>
			<p class="text-zinc-400 mb-6">Manage your account details and preferences</p>
			<div class="space-y-6">
			<div class="space-y-2">
				<label for="username" class="block text-sm font-medium">Username</label>
				<input
				id="username"
				bind:value={username}
				class="w-full px-3 py-2 bg-zinc-900 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
				placeholder="Enter your username"
				/>
			</div>
			<div class="space-y-2">
				<label for="email" class="block text-sm font-medium">Email</label>
				<input
				id="email"
				type="email"
				bind:value={email}
				class="w-full px-3 py-2 bg-zinc-900 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
				placeholder="Enter your email"
				/>
			</div>
			<div class="space-y-2">
				<label for="current-password" class="block text-sm font-medium">Current Password</label>
				<input
				id="current-password"
				type="password"
				bind:value={currentPassword}
				class="w-full px-3 py-2 bg-zinc-900 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
				placeholder="Enter current password"
				/>
			</div>
			<div class="space-y-2">
				<label for="new-password" class="block text-sm font-medium">New Password</label>
				<input
				id="new-password"
				type="password"
				bind:value={newPassword}
				class="w-full px-3 py-2 bg-zinc-900 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
				placeholder="Enter new password"
				/>
			</div>
			<button
				onclick={handleSaveChanges}
				class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-zinc-800"
			>
				Save Changes
			</button>
			</div>
		</div>

		<div class="bg-zinc-925 border border-zinc-900 rounded-lg shadow-lg overflow-hidden w-1/2 p-6">
			<h2 class="text-2xl font-bold mb-2">Preferences</h2>
			<p class="text-zinc-400 mb-6">Customize your app experience</p>
			<div class="flex flex-col">
				{#each $preferences as preference, index}
					<Preference preference={preference} index={index}/>
				{/each}
			</div>
		</div>

		<div class="bg-zinc-925 border border-red-900 rounded-lg shadow-lg overflow-hidden w-1/2 p-6">
			<div class="mb-6">
				<h2 class="text-2xl font-semibold">Account</h2>
				<p class="text-sm text-gray-500">Manage your account settings</p>
			</div>

			<div class="flex flex-row gap-4">
				<a href="/" class="w-full text-center rounded-lg bg-red-600 px-4 py-2 text-zinc-50 hover:bg-red-600">
					Logout
				</a>

				<button onclick={handleDeleteAccount} class="w-full rounded-lg bg-zinc-900 px-4 py-2 text-red-600 hover:bg-zinc-850 ring-1 ring-red-900">
					Delete Account
				</button>
			</div>
		</div>
	</div>
</div>

<!-- <p class="mt-2 text-sm text-gray-500">
	Once you delete your account, there is no going back. Please be certain.
</p> -->