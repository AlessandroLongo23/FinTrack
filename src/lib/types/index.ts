import type { SupabaseClient, Session, User } from '@supabase/supabase-js';

// ─── Database Entities ───────────────────────────────────────────────

export interface Account {
	id: string;
	user_id: string;
	name: string;
	type: string;
	hex_color: string;
	currency: string;
	balance: number;
	order: number;
	created_at: string;
}

export interface Transaction {
	id: string;
	account_id: string;
	category_id: string | null;
	title: string;
	amount: number;
	income: boolean;
	date: string;
	excluded: boolean;
	created_at?: string;
}

export interface TransactionWithCategory extends Transaction {
	category?: Category | null;
	category_name?: string;
	subcategory_name?: string;
	hex_color?: string;
}

export interface Budget {
	id: string;
	account_id: string;
	name: string;
	amount: number;
	startDate: string;
	endDate: string;
	hex_color: string;
	order?: number;
	created_at?: string;
}

export interface Category {
	id: string;
	user_id: string;
	name: string;
	subcategory_name: string;
	hex_color: string;          // accepts oklch() strings or legacy hex / 0xff prefix
	icon?: string;              // Iconify Solar id, e.g. "solar:bowl-spoon-bold"
	parent_id?: string | null;  // null = top-level category; uuid = subcategory
	order?: number;
	created_at?: string;
}

export interface CategoryWithChildren extends Category {
	children: Category[];
}

// ─── UI / Store Types ────────────────────────────────────────────────

export type NotificationType = 'success' | 'error' | 'info';
export type NotificationPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface Notification {
	id: string;
	message: string;
	type: NotificationType;
	position: NotificationPosition;
}

export interface ColorOption {
	hex: string;
	name: string;
}

export interface FeatureCard {
	title: string;
	description: string;
	icon?: string;
	accent?: string;
}

export interface Preference {
	title: string;
	description: string;
	value: boolean;
}

export interface Review {
	name: string;
	role: string;
	rating: number;
	content: string;
}

export enum Currency {
	// Defaults
	EUR = 'EUR',
	USD = 'USD',
	GBP = 'GBP',
	JPY = 'JPY',
	// Major global
	AUD = 'AUD',
	CAD = 'CAD',
	CHF = 'CHF',
	CNY = 'CNY',
	HKD = 'HKD',
	NZD = 'NZD',
	SGD = 'SGD',
	// Europe
	DKK = 'DKK',
	NOK = 'NOK',
	SEK = 'SEK',
	ISK = 'ISK',
	PLN = 'PLN',
	CZK = 'CZK',
	HUF = 'HUF',
	RON = 'RON',
	BGN = 'BGN',
	RSD = 'RSD',
	HRK = 'HRK',
	// Asia
	INR = 'INR',
	KRW = 'KRW',
	THB = 'THB',
	IDR = 'IDR',
	MYR = 'MYR',
	PHP = 'PHP',
	VND = 'VND',
	TWD = 'TWD',
	PKR = 'PKR',
	BDT = 'BDT',
	// Middle East
	AED = 'AED',
	SAR = 'SAR',
	QAR = 'QAR',
	KWD = 'KWD',
	ILS = 'ILS',
	// Africa
	ZAR = 'ZAR',
	NGN = 'NGN',
	EGP = 'EGP',
	KES = 'KES',
	GHS = 'GHS',
	MAD = 'MAD',
	ETB = 'ETB',
	TZS = 'TZS',
	// South America
	BRL = 'BRL',
	MXN = 'MXN',
	ARS = 'ARS',
	CLP = 'CLP',
	COP = 'COP',
	PEN = 'PEN',
	UYU = 'UYU',
}

/** Chart bucket size for spending / balance graphs */
export const GraphInterval = {
	Monthly: 'Monthly',
	Weekly: 'Weekly',
	Daily: 'Daily',
} as const;
export type GraphInterval = (typeof GraphInterval)[keyof typeof GraphInterval];

export type GraphType = 'spending' | 'balance';

// ─── Date / amount filters (transactions table & related UI) ─────────

/** Preset periods for the transaction date filter (values are stable storage keys). */
export enum DateFilterPresets {
	TODAY = 'today',
	YESTERDAY = 'yesterday',
	THIS_WEEK = 'thisWeek',
	LAST_WEEK = 'lastWeek',
	THIS_MONTH = 'thisMonth',
	LAST_MONTH = 'lastMonth',
	THIS_YEAR = 'thisYear',
	LAST_YEAR = 'lastYear',
	CUSTOM_RANGE = 'custom-range',
	NONE = 'none',
}

export enum DateFilterType {
	CONTAINS = 'contains',
	INTERVAL = 'interval',
	PRESET = 'preset',
	EXACT = 'exact',
	NONE = 'none',
}

export enum AmountFilterType {
	CONTAINS = 'contains',
	EXACT = 'exact',
	INTERVAL = 'interval',
	COMPARISON = 'comparison',
	NONE = 'none',
	/** Encoded value stored in `filters.amount` when a min/max range is applied */
	CUSTOM_RANGE = 'custom-range',
}

export enum AmountComparisonOperator {
	GREATER_THAN = 'gt',
	LESS_THAN = 'lt',
	EQUAL_TO = 'eq',
}

export interface AmountComparison {
	operator: AmountComparisonOperator;
	value: number;
}

/** Prefix for serialized date preset selection in `filters.date` */
export const DATE_FILTER_PRESET_PREFIX = 'preset-' as const;

export function encodeDatePresetFilter(preset: DateFilterPresets): string {
	return `${DATE_FILTER_PRESET_PREFIX}${preset}`;
}

export function parseDatePresetFromFilter(encoded: string): DateFilterPresets | null {
	if (!encoded.startsWith(DATE_FILTER_PRESET_PREFIX)) return null;
	const key = encoded.slice(DATE_FILTER_PRESET_PREFIX.length);
	return (Object.values(DateFilterPresets) as string[]).includes(key)
		? (key as DateFilterPresets)
		: null;
}

/** Presets shown in the transaction table date filter (excludes sentinel / custom). */
export const TRANSACTION_DATE_PRESET_OPTIONS: readonly DateFilterPresets[] = [
	DateFilterPresets.TODAY,
	DateFilterPresets.YESTERDAY,
	DateFilterPresets.THIS_WEEK,
	DateFilterPresets.LAST_WEEK,
	DateFilterPresets.THIS_MONTH,
	DateFilterPresets.LAST_MONTH,
	DateFilterPresets.THIS_YEAR,
	DateFilterPresets.LAST_YEAR,
] as const;

export const DATE_FILTER_PRESET_LABEL: Partial<Record<DateFilterPresets, string>> = {
	[DateFilterPresets.TODAY]: 'Today',
	[DateFilterPresets.YESTERDAY]: 'Yesterday',
	[DateFilterPresets.THIS_WEEK]: 'This week',
	[DateFilterPresets.LAST_WEEK]: 'Last week',
	[DateFilterPresets.THIS_MONTH]: 'This month',
	[DateFilterPresets.LAST_MONTH]: 'Last month',
	[DateFilterPresets.THIS_YEAR]: 'This year',
	[DateFilterPresets.LAST_YEAR]: 'Last year',
};

export enum TransactionDirectionFilter {
	ALL = '',
	INCOME = 'income',
	EXPENSE = 'expense',
}

/** In-memory shape for the transactions table filter row */
export interface TransactionTableFilters {
	date: string;
	name: string;
	category: string;
	subcategory: string;
	account: string;
	amount: string;
	type: TransactionDirectionFilter;
}

export type TransactionFilterColumn =
	| 'date'
	| 'name'
	| 'category'
	| 'subcategory'
	| 'account'
	| 'amount'
	| 'type';

/** Selection when user picks a bar/point on spending or category charts */
export interface SelectedTimeFrame {
	start?: Date | string;
	end?: Date | string;
	label?: string;
	index?: number | null;
	date?: Date;
}

export interface MonthName {
	abbr: string;
	full: string;
}

export interface WeekDay {
	abbr: string;
	full: string;
}

// ─── Grouped Data Types ─────────────────────────────────────────────

export interface SubcategoryGroup {
	name: string;
	amount: number;
	hex_color: string;
	icon?: string;
	income: boolean;
}

export interface CategoryGroup {
	name: string;
	total: number;
	hex_color: string;
	icon?: string;
	income: boolean;
	subcategories: SubcategoryGroup[];
}

export interface DateGroupedTransactions {
	[year: string]: {
		[month: string]: {
			[day: string]: TransactionWithCategory[];
		};
	};
}

// ─── Store Types ─────────────────────────────────────────────────────

export interface AccountsStore {
	subscribe: (run: (value: Account[]) => void) => () => void;
	update: (updater: (value: Account[]) => Account[]) => void;
	refresh: () => Promise<void>;
	isInitialized: () => boolean;
	destroy: () => void;
}

export interface TransactionsStore {
	subscribe: (run: (value: Transaction[]) => void) => () => void;
	refresh: () => void;
	update: (updater: (value: Transaction[]) => Transaction[]) => void;
	destroy: () => void;
}

export interface BudgetsStore {
	subscribe: (run: (value: Budget[]) => void) => () => void;
	update: (updater: (value: Budget[]) => Budget[]) => void;
	refresh: () => void;
	destroy: () => void;
}

export interface CategoriesStore {
	subscribe: (run: (value: Category[]) => void) => () => void;
	update: (updater: (value: Category[]) => Category[]) => void;
	refresh: () => void;
	destroy: () => void;
}

export interface NotificationPopupStore {
	subscribe: (run: (value: Notification[]) => void) => () => void;
	show: (message: string, type?: NotificationType, duration?: number, position?: NotificationPosition) => void;
	dismiss: (id: string) => void;
	success: (msg: string, duration?: number) => void;
	error: (msg: string, duration?: number) => void;
	info: (msg: string, duration?: number) => void;
}

export interface ThemeStore {
	subscribe: (run: (value: string) => void) => () => void;
	setTheme: (theme: string) => void;
}

export type ExchangeRates = Record<string, number>;

// ─── Supabase Re-exports for convenience ─────────────────────────────

export type { SupabaseClient, Session, User };
