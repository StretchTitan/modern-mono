import { createFeatureSelector, createSelector } from '@ngrx/store';
import { Notification } from './notification.actions';

export interface NotificationState {
  notifications: Notification[];
  isCartHighlighted: boolean;
}

export const initialNotificationState: NotificationState = {
  notifications: [],
  isCartHighlighted: false
};

export const selectNotificationState = createFeatureSelector<NotificationState>('notification');

export const selectAllNotifications = createSelector(
  selectNotificationState,
  (state) => state.notifications
);

export const selectActiveNotifications = createSelector(
  selectAllNotifications,
  (notifications) => notifications.filter(notification => !!notification)
);

export const selectLatestNotification = createSelector(
  selectActiveNotifications,
  (notifications) => notifications.length > 0 ? notifications[notifications.length - 1] : null
);

export const selectNotificationById = (id: string) => createSelector(
  selectActiveNotifications,
  (notifications) => notifications.find(notification => notification.id === id)
);

export const selectHasNotifications = createSelector(
  selectActiveNotifications,
  (notifications) => notifications.length > 0
);

export const selectNotificationCount = createSelector(
  selectActiveNotifications,
  (notifications) => notifications.length
);

export const selectIsCartHighlighted = createSelector(
  selectNotificationState,
  (state) => state.isCartHighlighted
);

// Success notifications specifically
export const selectSuccessNotifications = createSelector(
  selectActiveNotifications,
  (notifications) => notifications.filter(notification => notification.notificationType === 'success')
);

// Error notifications specifically
export const selectErrorNotifications = createSelector(
  selectActiveNotifications,
  (notifications) => notifications.filter(notification => notification.notificationType === 'error')
);