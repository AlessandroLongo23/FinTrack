let _isOpen: boolean = $state(false);

export const activityModal = {
    get isOpen() { return _isOpen; },
    open()  { _isOpen = true; },
    close() { _isOpen = false; },
    toggle() { _isOpen = !_isOpen; }
};
