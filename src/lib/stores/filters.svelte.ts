import { writable, type Writable } from 'svelte/store';
import type { SelectedTimeFrame } from '$lib/types';

export {
	DateFilterPresets,
	DateFilterType,
	AmountFilterType,
	AmountComparisonOperator,
	type AmountComparison,
	DATE_FILTER_PRESET_PREFIX,
	encodeDatePresetFilter,
	parseDatePresetFromFilter,
	TRANSACTION_DATE_PRESET_OPTIONS,
	DATE_FILTER_PRESET_LABEL,
	TransactionDirectionFilter,
	type TransactionTableFilters,
	type TransactionFilterColumn,
} from '$lib/types';

export const selectedTimeFrame: Writable<SelectedTimeFrame | null> = writable(null);

export function resetFilters(): void {
	selectedTimeFrame.set(null);
}
