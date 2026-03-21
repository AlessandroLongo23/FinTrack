import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	js.configs.recommended,
	...tseslint.configs.recommended,
	...svelte.configs['flat/recommended'],
	{
		languageOptions: {
			globals: {
				...globals.browser,
				...globals.node
			}
		}
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: {
				// Enables Svelte 5 runes + TypeScript in <script lang="ts">
				parser: tseslint.parser
			}
		},
		rules: {
			// ── Accessibility (WCAG AA target) ──────────────────────────────────
			// Surface ALL Svelte compiler a11y warnings as errors.
			// Covers: missing alt, label associations, keyboard event parity,
			// ARIA roles/attributes, focus management, and more.
			'svelte/valid-compile': ['error', { ignoreWarnings: false }],

			// ── Code quality ────────────────────────────────────────────────────
			'svelte/require-each-key': 'warn',

			// ── Intentional patterns — suppress noisy false positives ────────────
			// Project doesn't use SvelteKit base path, so these are safe to skip
			'svelte/no-navigation-without-resolve': 'off',
			// {@html} is used intentionally in chart tooltips with controlled data
			'svelte/no-at-html-tags': 'warn',
			// TypeScript handles undefined variable checking — no-undef has false
			// positives with Svelte 5 rune-style $props() and D3 imports
			'no-undef': 'off',

			// ── Svelte 5 upgrade recommendations (not a11y, reduce noise) ────────
			'svelte/prefer-svelte-reactivity': 'warn',
			'svelte/prefer-writable-derived': 'warn',
			// <svelte:component> deprecation is a Svelte 5 upgrade task, not a11y
			// (suppress since valid-compile already reports it as a warning)

			// ── TypeScript ───────────────────────────────────────────────────────
			'@typescript-eslint/no-explicit-any': 'warn',
			'@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
			// Allow non-null assertions which are common in Svelte event handlers
			'@typescript-eslint/no-non-null-assertion': 'off'
		}
	},
	{
		// Ignore build artifacts and generated files
		ignores: ['.svelte-kit/**', 'build/**', 'dist/**', 'node_modules/**']
	}
);
