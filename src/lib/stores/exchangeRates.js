import { notificationPopup } from '$lib/stores/notificationPopup';
import { writable } from 'svelte/store';

export const exchangeRates = writable({});

export const fetchExchangeRates = async () => {
    try {
        const response = await fetch(
            'https://api.frankfurter.app/latest'
        );
        const data = await response.json();
        
        if (data.rates) {
            exchangeRates.set(data.rates);
        } else {
            console.error('Failed to fetch exchange rates');
            notificationPopup.error('Failed to fetch exchange rates!');
        }
    } catch (error) {
        console.error('Error fetching exchange rates:', error);
        notificationPopup.error('Error fetching exchange rates!');
    }
};