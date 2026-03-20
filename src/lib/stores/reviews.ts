import { writable } from 'svelte/store';
import type { Review } from '$lib/types';

export const reviews = writable<Review[]>([
	{
		name: "Alex Johnson",
		role: "Young Professional",
		rating: 5,
		content: "FinTrack's category tracking has completely changed how I view my spending habits. I've saved hundreds by identifying unnecessary expenses!"
	},
	{
		name: "Sarah Lee",
		role: "Married Couple",
		rating: 4,
		content: "The shared accounts feature makes managing household expenses with my partner so much easier. No more spreadsheets or arguments about money!"
	},
	{
		name: "Michael Chen",
		role: "Student",
		rating: 5,
		content: "The subscription tracker helped me realize I was spending over $100 monthly on services I barely used. Canceling them was a game-changer for my budget."
	}
]);
