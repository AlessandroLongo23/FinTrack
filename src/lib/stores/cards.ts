import { writable } from 'svelte/store';
import type { FeatureCard } from '$lib/types';

export const budgetingCards = writable<FeatureCard[]>([
    {
        title: "Expense Categorization",
        description: "Automatically categorize your expenses and gain insights into your spending patterns.",
        icon: "Tag"
    },
    {
        title: "Budget Alerts",
        description: "Set custom budget limits and receive notifications when you're approaching your thresholds.",
        icon: "Bell"
    },
    {
        title: "Spending Analytics",
        description: "Visualize your financial data with interactive charts and detailed reports.",
        icon: "TrendingUp"
    }
]);

export const investingCards = writable<FeatureCard[]>([
    {
        title: "Multiple Accounts",
        description: "Manage all your bank accounts, credit cards, and cash in one centralized dashboard.",
        icon: "Building2"
    },
    {
        title: "Currency Conversion",
        description: "Track expenses across different currencies with automatic exchange rate calculations.",
        icon: "Globe"
    },
    {
        title: "Account Transfers",
        description: "Record transfers between accounts to maintain an accurate picture of your finances.",
        icon: "ArrowLeftRight"
    }
]);
