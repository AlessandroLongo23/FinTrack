import { GraphInterval, type GraphType } from '$lib/types';

// Default period count (in the interval's native unit) for each interval
const intervalDefaults: Record<GraphInterval, number> = {
	[GraphInterval.Daily]:   14,  // 2 weeks
	[GraphInterval.Weekly]:  8,   // 8 weeks
	[GraphInterval.Monthly]: 12,  // 12 months
};

class GraphState {
	selectedInterval: GraphInterval = $state(GraphInterval.Monthly);
	/** Number of periods in the selected interval's native unit (days/weeks/months). */
	selectedMonths: number = $state(12);
	activeGraph: GraphType = $state('spending');
	showProjection: boolean = $state(false);
	canProject: boolean = $state(false);
	avgIncome: number = $state(0);
	avgExpense: number = $state(0);

	setInterval(interval: GraphInterval): void {
		this.selectedInterval = interval;
		this.selectedMonths = intervalDefaults[interval];
	}

	toggleGraph(): void {
		this.activeGraph = this.activeGraph === 'spending' ? 'balance' : 'spending';
	}
}

export const graphState = new GraphState();
