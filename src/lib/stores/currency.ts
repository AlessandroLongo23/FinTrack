import { writable } from 'svelte/store';
import { Currency } from '$lib/types';

export const currenciesNameMap: Record<Currency, string> = {
    [Currency.EUR]: 'Euro',
    [Currency.USD]: 'United States Dollar',
    [Currency.GBP]: 'British Pound',
    [Currency.DKK]: 'Danish Krone',
    [Currency.NOK]: 'Norwegian Krone',
    [Currency.SEK]: 'Swedish Krona',
    [Currency.CHF]: 'Swiss Franc',
    [Currency.JPY]: 'Japanese Yen',
    [Currency.CNY]: 'Chinese Yuan',
};

export const currencySymbolsMap: Record<Currency, string> = {
    [Currency.EUR]: '\u20ac',
    [Currency.USD]: '$',
    [Currency.GBP]: '\u00a3',
    [Currency.DKK]: 'kr',
    [Currency.NOK]: 'kr',
    [Currency.SEK]: 'kr',
    [Currency.CHF]: 'CHF',
    [Currency.JPY]: '\u00a5',
    [Currency.CNY]: '\u00a5',
};

export const baseCurrency = writable<Currency>(Currency.EUR);
