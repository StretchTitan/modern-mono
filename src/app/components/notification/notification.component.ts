import { Component, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { 
  selectActiveNotifications,
} from '../../store/notification/notification.selectors';
import { NotificationActions, Notification } from '../../store/notification/notification.actions';

@Component({
  selector: 'app-notification',
  standalone: true, // Demo Purposes: "standalone: true" is now default
  imports: [CommonModule],
  templateUrl: './notification.component.html',
  styleUrls: ['./notification.component.scss']
})
export class NotificationComponent {
  private store = inject(Store);
  private router = inject(Router);

  NOTIFICATION_ICONS: { [key in Notification['notificationType']]: string } = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  notifications$: Observable<Notification[]> = this.store.select(selectActiveNotifications);

  onCloseNotification(notificationId: string): void {
    this.store.dispatch(NotificationActions.hideNotification({ id: notificationId }));
  }

  goToCart(notification: Notification): void {
    this.router.navigate(['/cart']);
    this.store.dispatch(NotificationActions.hideNotification({ id: notification.id }));
  }
}
