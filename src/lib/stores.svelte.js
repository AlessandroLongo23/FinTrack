import { writable } from 'svelte/store';

export const accounts = writable([]);
export const accountIndex = writable(0);