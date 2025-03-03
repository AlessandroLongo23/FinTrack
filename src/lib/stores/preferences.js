import { writable } from 'svelte/store';

export const preferences = writable([
    {
        title: 'Email Notifications',
        description: 'Receive email updates about your account activity',
        value: true
    },
    {
        title: 'Monthly Reports',
        description: 'Get detailed monthly spending reports',
        value: true
    },
    {
        title: 'Two Factor',
        description: 'Add an extra layer of security to your account',
        value: false
    },  
    {
        title: 'Budget Alerts',
        description: 'Get notified when you\'re close to your spending limits',
        value: true
    }
]);