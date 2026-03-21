import { writable } from 'svelte/store';
import type { FeatureCard } from '$lib/types';

export const features = writable<FeatureCard[]>([
	{
		title: "Category Tracking",
		description: "Visualize your spending habits with intuitive charts that break down expenses by category.",
		icon: "PieChart"
	},
	{
		title: "Shared Accounts",
		description: "Track common expenses with partners, family members, or friends for better financial transparency.",
		icon: "Users"
	},
	{
		title: "Subscription Management",
		description: "Keep track of all your recurring payments in one place — from streaming to gym memberships.",
		icon: "RefreshCw"
	},
	{
		title: "Budget Alerts",
		description: "Set custom spending limits and get notified before you exceed your monthly thresholds.",
		icon: "BellRing"
	},
	{
		title: "Spending Analytics",
		description: "Dive deep into your financial data with interactive charts, trends, and detailed reports.",
		icon: "BarChart3"
	},
	{
		title: "Multiple Accounts",
		description: "Manage all your bank accounts, credit cards, and cash in one centralized dashboard.",
		icon: "CreditCard"
	}
]);
