import { writable } from 'svelte/store';

export const budgetingCards = writable([
    {
        title: "Expense Tracking",
        description: "Track your spending habits and categorize expenses automatically"
    },
    {
        title: "Budget Goals", 
        description: "Set and monitor custom budget goals for different spending categories"
    },
    {
        title: "Savings Plans",
        description: "Create personalized savings plans to reach your financial goals"
    }
]);