import { GraphInterval, type GraphType } from '$lib/types';

class GraphState {
	selectedInterval: GraphInterval = $state(GraphInterval.Monthly);
	selectedMonths: number = $state(12);
	activeGraph: GraphType = $state('spending');

	toggleGraph(): void {
		this.activeGraph = this.activeGraph === 'spending' ? 'balance' : 'spending';
	}
}

export const graphState = new GraphState();
