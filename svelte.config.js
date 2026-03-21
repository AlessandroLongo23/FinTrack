import adapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter()
	},
	// Filter out false-positive from eslint-plugin-svelte passing `experimental.async`
	// to Svelte 5 compiler versions that don't support it.
	warningFilter: (warning) => warning.code !== 'options_unrecognised'
};

export default config;
