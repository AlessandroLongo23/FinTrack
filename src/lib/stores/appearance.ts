import { writable } from 'svelte/store';
import type { ColorOption } from '$lib/types';

// ── Widget defaults ──────────────────────────────────────────────────────────
// Use the .card component class (defined in app.css @layer components)
// so all widgets inherit the design system automatically.
export const widgetStyle = 'card animate-appear';
export const widgetTitleStyle = 'section-title';

// ── Sidebar hover state ──────────────────────────────────────────────────────
export const isHovering = writable<boolean>(false);

// ── Category / budget color palette ─────────────────────────────────────────
// These are used for user-assigned category/account colors.
// They are intentional literal hex values — not design tokens —
// because they represent user-visible color choices, not UI chrome.
export const colors: ColorOption[] = [
    { hex: '#ef4444', name: 'Red' },
    { hex: '#f97316', name: 'Orange' },
    { hex: '#f59e0b', name: 'Amber' },
    { hex: '#eab308', name: 'Yellow' },
    { hex: '#84cc16', name: 'Lime' },
    { hex: '#22c55e', name: 'Green' },
    { hex: '#10b981', name: 'Emerald' },
    { hex: '#14b8a6', name: 'Teal' },
    { hex: '#06b6d4', name: 'Cyan' },
    { hex: '#0ea5e9', name: 'Sky' },
    { hex: '#3b82f6', name: 'Blue' },
    { hex: '#6366f1', name: 'Indigo' },
    { hex: '#8b5cf6', name: 'Violet' },
    { hex: '#a855f7', name: 'Purple' },
    { hex: '#d946ef', name: 'Fuchsia' },
    { hex: '#ec4899', name: 'Pink' }
];
