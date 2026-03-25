import { writable } from 'svelte/store';
import type { Notification, NotificationType, NotificationPosition, NotificationPopupStore } from '$lib/types';

const createNotificationPopupStore = (): NotificationPopupStore => {
    const { subscribe, update } = writable<Notification[]>([]);

    const dismiss = (id: string): void => {
        update(notifications => notifications.filter(n => n.id !== id));
    };

    const show = (
        message: string,
        type: NotificationType = 'info',
        duration: number = 3000,
        position: NotificationPosition = 'bottom-right'
    ): void => {
        const id = Math.random().toString(36).slice(2);

        update(notifications => [
            ...notifications,
            { id, message, type, position }
        ]);

        if (duration > 0) {
            setTimeout(() => {
                dismiss(id);
            }, duration);
        }
    };

    return {
        subscribe,
        show,
        dismiss,
        success: (msg: string, duration?: number) => show(msg, 'success', duration),
        error: (msg: string, duration?: number) => show(msg, 'error', duration),
        info: (msg: string, duration?: number) => show(msg, 'info', duration)
    };
};

export const notificationPopup = createNotificationPopupStore();
