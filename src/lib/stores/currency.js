import { writable } from 'svelte/store';

export const currencies = {
    'EUR': '€',
    'USD': '$',
    'GBP': '£',
    'DKK': 'kr',
    'NOK': 'kr',
    'SEK': 'kr',
    'CHF': 'CHF',
    'JPY': '¥',
    'CNY': '¥',
    'INR': '₹',
};

export const baseCurrency = writable('EUR');