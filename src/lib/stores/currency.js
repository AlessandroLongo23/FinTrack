import { writable } from 'svelte/store';

export const currencies = {
    'EUR': '€',
    'USD': '$',
    'GBP': '£',
    'DKK': 'kr'
};

// Create a writable store for the base currency with EUR as default
export const baseCurrency = writable('EUR');