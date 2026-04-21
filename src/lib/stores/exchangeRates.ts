import { notificationPopup } from '$lib/stores/notificationPopup';
import { writable } from 'svelte/store';
import type { ExchangeRates } from '$lib/types';

export const exchangeRates = writable<ExchangeRates>({});

export const fetchExchangeRates = async (): Promise<void> => {
    try {
        const response = await fetch(
            'https://api.frankfurter.dev/v1/latest'
        );
        const data = await response.json();

        if (data.rates) {
            exchangeRates.set(data.rates as ExchangeRates);
        } else {
            console.error('Failed to fetch exchange rates');
            notificationPopup.error('Failed to fetch exchange rates!');
        }
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        notificationPopup.error('Error fetching exchange rates!');
    }
};
