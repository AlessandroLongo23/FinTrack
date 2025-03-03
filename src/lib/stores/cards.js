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

export const investingCards = writable([
    {
        title: "Portfolio Management",
        description: "Build and manage your investment portfolio with expert guidance"
    },
    {
        title: "Market Analysis",
        description: "Access real-time market data and comprehensive analysis tools"
    },
    {
        title: "Investment Education",
        description: "Learn investing basics through interactive tutorials and resources"
    }
]);
