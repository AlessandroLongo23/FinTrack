import { writable } from 'svelte/store';

export const features = writable([
	{ 
		title: "Virtual Portfolio", 
		description: "Practice investing with $100,000 in virtual money. Learn trading strategies without any real financial risk."
	},
	{ 
		title: "Real-Time Market Data", 
		description: "Access live stock market data and charts to make informed investment decisions in your practice portfolio."
	},
	{ 
		title: "Investment Education", 
		description: "Learn investing basics through interactive tutorials, market analysis tools, and personalized insights."
	}
]); 