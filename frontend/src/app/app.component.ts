import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router , RouterModule} from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from './core/services/auth.service';
import { LoadingService } from './core/services/loading.service';
import { NotificationService } from './core/services/notification.service';
import { SocketService } from './core/services/socket.service';
import { User } from './core/models/user.model';
import { NotificationComponent } from './shared/components/notification/notification.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressBarModule,
    MatDividerModule,
    NotificationComponent
  ],
  template: `
    <!-- Loading bar -->
    <mat-progress-bar mode="indeterminate" *ngIf="loading$ | async"></mat-progress-bar>

    <!-- Navigation toolbar -->
    <mat-toolbar color="primary" *ngIf="isAuthenticated$ | async">
      <div class="toolbar-content">
        <div class="nav-left">
          <button mat-icon-button routerLink="/dashboard">
            <mat-icon>dashboard</mat-icon>
          </button>
          <h1 class="app-title" routerLink="/dashboard">🎯 KanbanFlow</h1>
        </div>

        <div class="nav-center">
          <button mat-button routerLink="/dashboard" routerLinkActive="active">
            <mat-icon>dashboard</mat-icon>
            Dashboard
          </button>
          <button mat-button routerLink="/boards" routerLinkActive="active">
            <mat-icon>view_kanban</mat-icon>
            Boards
          </button>
        </div>

        <div class="nav-right">
          <!-- Socket connection status -->
          <mat-icon 
            class="connection-status" 
            [class.connected]="socketConnected$ | async"
            [class.disconnected]="!(socketConnected$ | async)"
            [title]="(socketConnected$ | async) ? 'Connected' : 'Disconnected'"
          >
            {{ (socketConnected$ | async) ? 'wifi' : 'wifi_off' }}
          </mat-icon>

          <!-- User menu -->
          <button mat-icon-button [matMenuTriggerFor]="userMenu" *ngIf="currentUser$ | async as user">
            <div class="user-avatar">
              <img 
                *ngIf="user.avatarUrl" 
                [src]="user.avatarUrl" 
                [alt]="user.name"
                class="avatar-image"
              >
              <mat-icon *ngIf="!user.avatarUrl">account_circle</mat-icon>
            </div>
          </button>

          <mat-menu #userMenu="matMenu">
            <div class="user-info" *ngIf="currentUser$ | async as user">
              <div class="user-name">{{ user.name }}</div>
              <div class="user-email">{{ user.email }}</div>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item routerLink="/profile">
              <mat-icon>person</mat-icon>
              Profile
            </button>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              Logout
            </button>
          </mat-menu>
        </div>
      </div>
    </mat-toolbar>

    <!-- Main content -->
    <main class="main-content" [class.with-toolbar]="isAuthenticated$ | async">
      <router-outlet></router-outlet>
    </main>

    <!-- Notifications -->
    <app-notification></app-notification>
  `,
  styles: [`
    .toolbar-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .app-title {
      font-size: 18px;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
      margin: 0;
    }

    .nav-center {
      display: flex;
      gap: 8px;
    }

    .nav-center button {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .nav-center button.active {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .connection-status {
      font-size: 18px;
      width: 24px;
      height: 24px;
    }

    .connection-status.connected {
      color: #4caf50;
    }

    .connection-status.disconnected {
      color: #f44336;
    }

    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .avatar-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .user-info {
      padding: 16px;
      max-width: 200px;
    }

    .user-name {
      font-weight: 500;
      font-size: 14px;
      margin-bottom: 4px;
    }

    .user-email {
      font-size: 12px;
      color: #666;
      word-break: break-all;
    }

    .main-content {
      min-height: 100vh;
    }

    .main-content.with-toolbar {
      min-height: calc(100vh - 64px);
    }

    mat-progress-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }

    @media (max-width: 768px) {
      .nav-center {
        display: none;
      }
      
      .app-title {
        font-size: 16px;
      }
    }
  `]
})
export class AppComponent implements OnInit {
  title = 'KanbanFlow';
  
  isAuthenticated$ = this.authService.isAuthenticated$;
  currentUser$ = this.authService.currentUser$;
  loading$ = this.loadingService.loading$;
  socketConnected$ = this.socketService.isConnected$;

  constructor(
    private authService: AuthService,
    private loadingService: LoadingService,
    private notificationService: NotificationService,
    private socketService: SocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Use setTimeout to avoid ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      // Initialize authentication state
      this.authService.isAuthenticated$.subscribe(isAuth => {
        if (isAuth) {
          // Refresh user profile to ensure we have latest data
          this.authService.getProfile().subscribe({
            error: (error) => {
              console.error('Error refreshing user profile:', error);
            }
          });
        }
      });
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.notificationService.success('Logged out', 'You have been successfully logged out');
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        // Even if logout fails on server, redirect to login
        this.router.navigate(['/auth/login']);
      }
    });
  }
}