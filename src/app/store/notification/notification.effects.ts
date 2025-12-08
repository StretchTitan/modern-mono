import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { NotificationActions } from './notification.actions';

@Injectable()
export class NotificationEffects {
  private actions$ = inject(Actions);
  private router = inject(Router);

  // NOTE: Auto-hide functionality is DISABLED
  // All notifications will persist until manually dismissed by the user
  // This ensures cart-added notifications remain visible until user action

  // Handle cart added notification action (View Cart)
  cartAddedAction$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.showCartAdded),
      tap(() => {
        // The action button will be handled by the component
        // This effect could handle analytics or other side effects
      })
    ),
    { dispatch: false }
  );

  // Handle notification action buttons
  handleNotificationActions$ = createEffect(() =>
    this.actions$.pipe(
      ofType(NotificationActions.showNotification),
      switchMap(action => {
        if (action.action) {
          // Execute the action function if provided
          try {
            // LOL
            action.action.action();
          } catch (error) {
            console.warn('Error executing notification action:', error);
          }
        }
        return EMPTY;
      })
    ),
    { dispatch: false }
  );
}