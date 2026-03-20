import { fontFamily } from "tailwindcss/defaultTheme";

const config = {
	darkMode: 'class',
	content: ["./src/**/*.{html,js,svelte,ts}"],
	safelist: ["dark"],
	theme: {
		container: {
			center: true,
			padding: "2rem",
			screens: {
				"2xl": "1400px"
			}
		},
		extend: {
			colors: {
				/* ── Existing semantic tokens (Bits UI / shadcn compat) ── */
				border:      "oklch(var(--border) / <alpha-value>)",
				input:       "oklch(var(--input) / <alpha-value>)",
				ring:        "oklch(var(--ring) / <alpha-value>)",
				background:  "oklch(var(--background) / <alpha-value>)",
				foreground:  "oklch(var(--foreground) / <alpha-value>)",
				primary: {
					DEFAULT:    "oklch(var(--primary) / <alpha-value>)",
					foreground: "oklch(var(--primary-foreground) / <alpha-value>)"
				},
				secondary: {
					DEFAULT:    "oklch(var(--secondary) / <alpha-value>)",
					foreground: "oklch(var(--secondary-foreground) / <alpha-value>)"
				},
				destructive: {
					DEFAULT:    "oklch(var(--destructive) / <alpha-value>)",
					foreground: "oklch(var(--destructive-foreground) / <alpha-value>)"
				},
				muted: {
					DEFAULT:    "oklch(var(--muted) / <alpha-value>)",
					foreground: "oklch(var(--muted-foreground) / <alpha-value>)"
				},
				accent: {
					DEFAULT:    "oklch(var(--accent) / <alpha-value>)",
					foreground: "oklch(var(--accent-foreground) / <alpha-value>)"
				},
				popover: {
					DEFAULT:    "oklch(var(--popover) / <alpha-value>)",
					foreground: "oklch(var(--popover-foreground) / <alpha-value>)"
				},
				card: {
					DEFAULT:    "oklch(var(--card) / <alpha-value>)",
					foreground: "oklch(var(--card-foreground) / <alpha-value>)"
				},

				/* ── New design system tokens ── */
				brand: {
					DEFAULT:    "oklch(var(--brand) / <alpha-value>)",
					hover:      "oklch(var(--brand-hover) / <alpha-value>)",
					foreground: "oklch(var(--brand-foreground) / <alpha-value>)"
				},
				success: {
					DEFAULT:    "oklch(var(--success) / <alpha-value>)",
					bg:         "oklch(var(--success-bg) / <alpha-value>)",
					foreground: "oklch(var(--success-foreground) / <alpha-value>)"
				},
				danger: {
					DEFAULT:    "oklch(var(--danger) / <alpha-value>)",
					bg:         "oklch(var(--danger-bg) / <alpha-value>)",
					foreground: "oklch(var(--danger-foreground) / <alpha-value>)"
				},
				surface: {
					DEFAULT: "oklch(var(--card) / <alpha-value>)",
					hover:   "oklch(var(--surface-hover) / <alpha-value>)"
				},

				/* ── Zinc extensions (kept for dark mode internal use) ── */
				zinc: {
					850: 'rgb(32 32 35)',
					925: 'rgb(17 17 19)'
				}
			},
			borderRadius: {
				sm:  "var(--radius-sm)",
				DEFAULT: "var(--radius)",
				lg:  "var(--radius)",
				xl:  "calc(var(--radius) + 4px)",
				"2xl": "calc(var(--radius) + 8px)",
				md:  "calc(var(--radius) - 2px)",
			},
			fontFamily: {
				sans: ["Inter", ...fontFamily.sans]
			},
			boxShadow: {
				card: "var(--shadow-card)",
				md:   "var(--shadow-md)",
				lg:   "var(--shadow-lg)",
				xl:   "var(--shadow-xl)",
			}
		}
	},
	plugins: [
		function({ addUtilities }) {
			addUtilities({
				'.interact-none': {
					'pointer-events': 'none',
					'user-select': 'none'
				}
			})
		},
	]
};

export default config;
