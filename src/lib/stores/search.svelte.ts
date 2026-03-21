class SearchStore {
    query: string = $state('');
    isActive: boolean = $state(false);

    get queryLower(): string {
        return this.query.toLowerCase();
    }

    setQuery(value: string): void {
        this.query = value;
    }

    toggleActive(): void {
        this.isActive = !this.isActive;
    }

    clear(): void {
        this.query = '';
        this.isActive = false;
    }
}

export const searchStore = new SearchStore();
