import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from './components/header.component';
// import { NotificationComponent } from './components/notification/notification.component';

@Component({
  imports: [HeaderComponent, RouterModule],
  // imports: [HeaderComponent, RouterModule, NotificationComponent],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'Phone Store - Mobile Phone Shopping';
}
