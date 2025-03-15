import { writable } from 'svelte/store';

// Store for the selected time frame
export const selectedTimeFrame = writable(null);

// Reset all filters
export function resetFilters() {
    selectedTimeFrame.set(null);
} 