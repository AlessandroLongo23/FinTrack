import { writable } from 'svelte/store';

export const budgetingCards = writable([
    {
        title: "Expense Categorization",
        description: "Automatically categorize your expenses and gain insights into your spending patterns"
    },
    {
        title: "Budget Alerts", 
        description: "Set custom budget limits and receive notifications when you're approaching your thresholds"
    },
    {
        title: "Spending Analytics",
        description: "Visualize your financial data with interactive charts and detailed reports"
    }
]);

export const investingCards = writable([
    {
        title: "Multiple Accounts",
        description: "Manage all your bank accounts, credit cards, and cash in one centralized dashboard"
    },
    {
        title: "Currency Conversion",
        description: "Track expenses across different currencies with automatic exchange rate calculations"
    },
    {
        title: "Account Transfers",
        description: "Record transfers between accounts to maintain an accurate picture of your finances"
    }
]);
