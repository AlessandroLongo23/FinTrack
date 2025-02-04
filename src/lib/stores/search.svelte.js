class SearchStore {
    query = $state('');
    isActive = $state(false);

    setQuery(value) {
        this.query = value.toLowerCase();
    }

    toggleActive() {
        this.isActive = !this.isActive;
    }

    clear() {
        this.query = '';
        this.isActive = false;
    }
}

export const searchStore = new SearchStore(); 