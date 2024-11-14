import { accounts } from '$lib/stores.svelte.js';

export async function load({ fetch }) {
    const response = await fetch('/accounts.json');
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

    return {};
}