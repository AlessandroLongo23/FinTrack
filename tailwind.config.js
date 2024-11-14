import aspectRatio from '@tailwindcss/aspect-ratio';
import containerQueries from '@tailwindcss/container-queries';
import forms from '@tailwindcss/forms';
import typography from '@tailwindcss/typography';

export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],

	theme: {
		extend: {
			keyframes: {
				appear: {
				  	"0%": {
						opacity: "0.8",
					},
				  	"100%": {
						opacity: "1",
					},
				},
				animation: {
					appear: "appear 0.5s ease-in-out",
				},
			},
		},
	},

	plugins: [typography, forms, containerQueries, aspectRatio]
};
