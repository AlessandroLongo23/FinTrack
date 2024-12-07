import { accounts } from '$lib/stores.svelte.js';

export async function load({ fetch }) {
    try {
        const response = await fetch('/accounts.json');
        if (!response.ok)
            throw new Error(`HTTP error! status: ${response.status}`);
        
        const data = await response.json();
        
        const processedData = data.map(account => ({
            ...account,
            transactions: account.transactions.map(transaction => ({
                ...transaction,
                date: new Date(transaction.date)
            })),
            budgets: account.budgets.map(budget => ({
                ...budget,
                start: new Date(budget.start),
                end: new Date(budget.end)
            }))
        }));

        accounts.set(processedData);
    } catch (error) {
        console.error('Error loading accounts:', error);
    }
    return {};
}