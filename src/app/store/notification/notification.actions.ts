import { createAction, props } from '@ngrx/store';

export interface NotificationAction {
  label: string;
  action: () => void;
}

export interface Notification {
  id: string;
  message: string;
  notificationType: 'success' | 'error' | 'warning' | 'info';
  duration?: number; // milliseconds, default 4000
  action?: NotificationAction;
  showCloseButton?: boolean;
}

export const showNotification = createAction(
  '[Notification] Show Notification',
  props<{ 
    message: string; 
    notificationType: Notification['notificationType'];
    duration?: number;
    action?: NotificationAction;
    showCloseButton?: boolean;
  }>()
);

export const showSuccess = createAction(
  '[Notification] Show Success',
  props<{ message: string; duration?: number; action?: NotificationAction }>()
);

export const showError = createAction(
  '[Notification] Show Error',
  props<{ message: string; duration?: number; action?: NotificationAction }>()
);

export const showWarning = createAction(
  '[Notification] Show Warning',
  props<{ message: string; duration?: number; action?: NotificationAction }>()
);

export const showInfo = createAction(
  '[Notification] Show Info',
  props<{ message: string; duration?: number; action?: NotificationAction }>()
);

export const showCartAdded = createAction(
  '[Notification] Show Cart Added',
  props<{ 
    itemName: string; 
    duration?: number;
  }>()
);

export const showPurchaseSuccess = createAction(
  '[Notification] Show Purchase Success',
  props<{ 
    totalAmount: number;
    itemCount: number;
  }>()
);

export const hideNotification = createAction(
  '[Notification] Hide Notification',
  props<{ id: string }>()
);

export const hideAllNotifications = createAction(
  '[Notification] Hide All Notifications'
);

export const autoHideNotification = createAction(
  '[Notification] Auto Hide Notification',
  props<{ id: string }>()
);

// Export actions object for backward compatibility
export const NotificationActions = {
  showNotification,
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showCartAdded,
  showPurchaseSuccess,
  hideNotification,
  hideAllNotifications,
  autoHideNotification
};