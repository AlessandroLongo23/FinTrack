import { writable } from 'svelte/store';

export const reviews = writable([
	{
		name: "Alex Johnson",
		role: "New Investor",
		rating: 5,
		content: "FinTrack's practice investing feature helped me learn the stock market without risking real money. Now I invest with confidence!"
	},
	{
		name: "Sarah Lee", 
		role: "Student",
		rating: 4,
		content: "The simulated portfolio feature is amazing! I learned so much about investing strategies through hands-on practice."
	},
	{
		name: "Michael Chen",
		role: "Recent Graduate", 
		rating: 5,
		content: "Thanks to FinTrack's risk-free investment simulator, I understand market dynamics and am ready to start real investing!"
	}
]);