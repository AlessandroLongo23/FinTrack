class GraphState {
    selectedInterval = $state('Monthly');
    selectedMonths = $state(12);
    activeGraph = $state('spending'); // 'spending' or 'balance'

    toggleGraph() {
        this.activeGraph = this.activeGraph === 'spending' ? 'balance' : 'spending';
    }
}

export const graphState = new GraphState(); 