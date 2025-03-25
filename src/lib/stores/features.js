import { writable } from 'svelte/store';

export const features = writable([
	{ 
		title: "Category Tracking", 
		description: "Visualize your spending habits with intuitive charts and plots that break down expenses by category."
	},
	{ 
		title: "Shared Accounts", 
		description: "Track common expenses with partners, family members, or friends for better financial transparency and planning."
	},
	{ 
		title: "Subscription Management", 
		description: "Keep track of all your recurring payments in one place, from streaming services to gym memberships and more."
	}
]); 