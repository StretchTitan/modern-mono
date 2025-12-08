import { createReducer, on, createFeature } from '@ngrx/store';
import { NotificationActions, Notification } from './notification.actions';
import { NotificationState, initialNotificationState } from './notification.selectors';

function generateNotificationId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

export const notificationReducer = createReducer(
  initialNotificationState,

  // Show notification
  on(NotificationActions.showNotification, (state, { message, notificationType, duration, action, showCloseButton }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message,
      notificationType,
      duration: duration ?? 4000,
      action,
      showCloseButton: showCloseButton ?? true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification],
      isCartHighlighted: notificationType === 'success' // Highlight cart for success notifications
    };
  }),

  // Show success notification
  on(NotificationActions.showSuccess, (state, { message, duration, action }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message,
      notificationType: 'success',
      duration: duration ?? 4000,
      action,
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification],
      isCartHighlighted: true
    };
  }),

  // Show error notification
  on(NotificationActions.showError, (state, { message, duration, action }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message,
      notificationType: 'error',
      duration: duration ?? 6000, // Longer duration for errors
      action,
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification]
    };
  }),

  // Show warning notification
  on(NotificationActions.showWarning, (state, { message, duration, action }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message,
      notificationType: 'warning',
      duration: duration ?? 5000,
      action,
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification]
    };
  }),

  // Show info notification
  on(NotificationActions.showInfo, (state, { message, duration, action }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message,
      notificationType: 'info',
      duration: duration ?? 4000,
      action,
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification]
    };
  }),

  // Show cart added notification (specialized success notification)
  on(NotificationActions.showCartAdded, (state, { itemName, duration }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message: `Thank you! We have added ${itemName} to the cart.`,
      notificationType: 'success',
      duration: duration ?? 3000,
      action: {
        label: 'View Cart',
        action: () => {} // Will be handled by effects
      },
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification],
      isCartHighlighted: true
    };
  }),

  // Show purchase success notification (specialized success notification)
  on(NotificationActions.showPurchaseSuccess, (state, { totalAmount, itemCount }): NotificationState => {
    const notification: Notification = {
      id: generateNotificationId(),
      message: `Purchase successful! $${totalAmount.toFixed(2)} for ${itemCount} item${itemCount !== 1 ? 's' : ''}`,
      notificationType: 'success',
      duration: 4000,
      action: undefined,
      showCloseButton: true
    };

    return {
      ...state,
      notifications: [...state.notifications, notification],
      isCartHighlighted: false // No cart highlight for purchase success
    };
  }),

  // Hide specific notification
  on(NotificationActions.hideNotification, (state, { id }): NotificationState => ({
    ...state,
    notifications: state.notifications.filter(notification => notification.id !== id),
    isCartHighlighted: state.notifications.length <= 1 ? false : state.isCartHighlighted
  })),

  // Auto hide notification (same as hide notification)
  on(NotificationActions.autoHideNotification, (state, { id }): NotificationState => ({
    ...state,
    notifications: state.notifications.filter(notification => notification.id !== id),
    isCartHighlighted: state.notifications.length <= 1 ? false : state.isCartHighlighted
  })),

  // Hide all notifications
  on(NotificationActions.hideAllNotifications, (state): NotificationState => ({
    ...state,
    notifications: [],
    isCartHighlighted: false
  }))
);

// Create the notification feature
export const notificationFeature = createFeature({
  name: 'notification',
  reducer: notificationReducer
});