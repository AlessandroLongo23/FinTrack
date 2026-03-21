import type { Transaction } from '$lib/types';

let _copyTarget: Transaction | null = $state(null);

export const copyTarget = {
    get value() { return _copyTarget; },
    set(t: Transaction) { _copyTarget = t; },
    clear() { _copyTarget = null; }
};
