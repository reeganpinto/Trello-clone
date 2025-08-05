import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { Board, Card } from '../../core/models/board.model';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  template: `
    <div class="dashboard-container">
      <!-- Welcome Section -->
      <div class="welcome-section">
        <h1>Welcome back, {{ (currentUser$ | async)?.name }}! 👋</h1>
        <p class="subtitle">Here's what's happening with your projects</p>
      </div>

      <!-- Quick Stats -->
      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon boards">view_kanban</mat-icon>
              <div class="stat-text">
                <div class="stat-number">{{ boards.length }}</div>
                <div class="stat-label">Active Boards</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon cards">assignment</mat-icon>
              <div class="stat-text">
                <div class="stat-number">{{ myCards.length }}</div>
                <div class="stat-label">Assigned Cards</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="stat-card">
          <mat-card-content>
            <div class="stat-content">
              <mat-icon class="stat-icon overdue">schedule</mat-icon>
              <div class="stat-text">
                <div class="stat-number">{{ overdueCards.length }}</div>
                <div class="stat-label">Overdue Cards</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Recent Boards -->
      <div class="section">
        <div class="section-header">
          <h2>Your Boards</h2>
          <button mat-raised-button color="primary" (click)="createBoard()">
            <mat-icon>add</mat-icon>
            New Board
          </button>
        </div>

        <div class="boards-grid" *ngIf="!boardsLoading; else boardsLoadingTemplate">
          <mat-card 
            *ngFor="let board of boards" 
            class="board-card"
            [style.background]="board.backgroundColor"
            (click)="openBoard(board)"
          >
            <mat-card-content>
              <div class="board-header">
                <h3 class="board-name">{{ board.name }}</h3>
                <mat-icon *ngIf="board.starred" class="star-icon">star</mat-icon>
              </div>
              <p class="board-description" *ngIf="board.description">
                {{ board.description }}
              </p>
              <div class="board-meta">
                <div class="board-members">
                  <mat-icon>people</mat-icon>
                  <span>{{ (board.members?.length || 1) }} member{{ (board.members?.length || 1) > 1 ? 's' : '' }}</span>
                </div>
                <mat-chip-set *ngIf="board.isPublic">
                  <mat-chip>Public</mat-chip>
                </mat-chip-set>
              </div>
            </mat-card-content>
          </mat-card>

          <!-- Create board card -->
          <mat-card class="board-card create-board-card" (click)="createBoard()">
            <mat-card-content>
              <div class="create-board-content">
                <mat-icon class="create-icon">add</mat-icon>
                <h3>Create new board</h3>
                <p>Start organizing your next project</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <ng-template #boardsLoadingTemplate>
          <div class="loading-container">
            <mat-spinner diameter="40"></mat-spinner>
            <p>Loading your boards...</p>
          </div>
        </ng-template>
      </div>

      <!-- My Cards -->
      <div class="section" *ngIf="myCards.length > 0">
        <div class="section-header">
          <h2>My Cards</h2>
          <button mat-button routerLink="/cards">
            View All
            <mat-icon>arrow_forward</mat-icon>
          </button>
        </div>

        <div class="cards-list">
          <mat-card 
            *ngFor="let card of myCards.slice(0, 5)" 
            class="card-item"
            (click)="openCard(card)"
          >
            <mat-card-content>
              <div class="card-header">
                <h4 class="card-title">{{ card.title }}</h4>
                <mat-chip 
                  class="priority-chip"
                  [class]="'priority-' + card.priority"
                >
                  {{ card.priority }}
                </mat-chip>
              </div>
              <p class="card-description" *ngIf="card.description">
                {{ card.description }}
              </p>
              <div class="card-meta">
                <span class="due-date" *ngIf="card.dueDate" [class.overdue]="card.isOverdue">
                  <mat-icon>schedule</mat-icon>
                  {{ card.dueDate | date:'short' }}
                </span>
                <span class="board-name">
                  <mat-icon>view_kanban</mat-icon>
                  {{ getBoardName(card.boardId) }}
                </span>
              </div>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }

    .welcome-section {
      margin-bottom: 32px;
    }

    .welcome-section h1 {
      font-size: 28px;
      font-weight: 500;
      margin: 0 0 8px 0;
      color: #333;
    }

    .subtitle {
      font-size: 16px;
      color: #666;
      margin: 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .stat-card {
      cursor: default;
    }

    .stat-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .stat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }

    .stat-icon.boards {
      color: #2196f3;
    }

    .stat-icon.cards {
      color: #4caf50;
    }

    .stat-icon.overdue {
      color: #f44336;
    }

    .stat-text {
      display: flex;
      flex-direction: column;
    }

    .stat-number {
      font-size: 24px;
      font-weight: 600;
      color: #333;
    }

    .stat-label {
      font-size: 14px;
      color: #666;
    }

    .section {
      margin-bottom: 32px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .section-header h2 {
      font-size: 20px;
      font-weight: 500;
      margin: 0;
      color: #333;
    }

    .boards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .board-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      color: white;
      min-height: 120px;
    }

    .board-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .create-board-card {
      background: linear-gradient(135deg, #f5f5f5, #e0e0e0) !important;
      color: #666 !important;
      border: 2px dashed #ccc;
    }

    .create-board-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      height: 100%;
      min-height: 80px;
    }

    .create-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      margin-bottom: 8px;
      opacity: 0.7;
    }

    .board-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }

    .board-name {
      font-size: 16px;
      font-weight: 500;
      margin: 0;
      color: inherit;
    }

    .star-icon {
      color: #ffd700;
      font-size: 20px;
    }

    .board-description {
      font-size: 14px;
      margin: 0 0 12px 0;
      opacity: 0.9;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .board-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }

    .board-members {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .cards-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .card-item {
      cursor: pointer;
      transition: transform 0.2s;
    }

    .card-item:hover {
      transform: translateX(4px);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }

    .card-title {
      font-size: 16px;
      font-weight: 500;
      margin: 0;
      color: #333;
    }

    .priority-chip {
      font-size: 11px;
      min-height: 24px;
    }

    .priority-chip.priority-low {
      background-color: #4caf50;
      color: white;
    }

    .priority-chip.priority-medium {
      background-color: #ff9800;
      color: white;
    }

    .priority-chip.priority-high {
      background-color: #f44336;
      color: white;
    }

    .priority-chip.priority-urgent {
      background-color: #9c27b0;
      color: white;
    }

    .card-description {
      font-size: 14px;
      color: #666;
      margin: 0 0 12px 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .card-meta {
      display: flex;
      gap: 16px;
      font-size: 12px;
      color: #666;
    }

    .due-date, .board-name {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .due-date.overdue {
      color: #f44336;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px;
      text-align: center;
    }

    .loading-container p {
      margin-top: 16px;
      color: #666;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 16px;
      }

      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .boards-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser$ = this.authService.currentUser$;
  boards: Board[] = [];
  myCards: Card[] = [];
  overdueCards: Card[] = [];
  boardsLoading = true;

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }
 

  

  private loadDashboardData(): void {
  // First, load the boards
  this.apiService.getBoards().subscribe({
    next: (boards) => {
      this.boards = boards;
      this.boardsLoading = false;

      // THEN, after the boards have loaded, load the user's cards
      this.apiService.getUserCards().subscribe({
        next: (cards) => {
          this.myCards = cards;
        },
        error: (error) => {
          console.error('Error loading user cards:', error);
        }
      });
    },
    error: (error) => {
      console.error('Error loading boards:', error);
      this.notificationService.error('Error', 'Failed to load boards');
      this.boardsLoading = false;
    }
  });

  // You can keep the overdue cards call here as it doesn't depend on board names
  this.apiService.getOverdueCards().subscribe({
    next: (cards) => {
      this.overdueCards = cards;
    },
    error: (error) => {
      console.error('Error loading overdue cards:', error);
    }
  });
}

  createBoard(): void {
    // TODO: Implement create board dialog
    this.router.navigate(['/boards/new']);
  }

  openBoard(board: Board): void {
    this.router.navigate(['/boards', board._id]);
  }

  openCard(card: Card): void {
    this.router.navigate(['/boards', card.boardId], { 
      queryParams: { card: card._id } 
    });
  }

  getBoardName(boardId: string | { _id: string, name: string }): string {
   // Check if boardId is a populated object
    if (typeof boardId === 'object' && boardId !== null && boardId.name) {
    return boardId.name;
    }

   // If it's a string, find the board in the main list
   if (typeof boardId === 'string') {
     const board = this.boards.find(b => b._id === boardId);
     return board ? board.name : 'Unknown Board';
   }

   return 'Unknown Board';
  }
}  