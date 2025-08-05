import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Board } from '../../../core/models/board.model';

@Component({
  selector: 'app-board-list',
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
    <div class="board-list-container">
      <div class="header">
        <h1>My Boards</h1>
        <button mat-raised-button color="primary" (click)="createBoard()">
          <mat-icon>add</mat-icon>
          Create Board
        </button>
      </div>

      <div class="boards-grid" *ngIf="!loading; else loadingTemplate">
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

      <ng-template #loadingTemplate>
        <div class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
          <p>Loading your boards...</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .board-list-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 24px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .header h1 {
      font-size: 24px;
      font-weight: 500;
      margin: 0;
      color: #333;
    }

    .boards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }

    .board-card {
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
      color: white;
      min-height: 140px;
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
      min-height: 100px;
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
      font-size: 18px;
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
      margin: 0 0 16px 0;
      opacity: 0.9;
      display: -webkit-box;
      -webkit-line-clamp: 3;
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

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px;
      text-align: center;
    }

    .loading-container p {
      margin-top: 16px;
      color: #666;
    }

    @media (max-width: 768px) {
      .board-list-container {
        padding: 16px;
      }

      .header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }

      .boards-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class BoardListComponent implements OnInit {
  boards: Board[] = [];
  loading = true;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadBoards();
  }

  private loadBoards(): void {
    this.apiService.getBoards().subscribe({
      next: (boards) => {
        this.boards = boards;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading boards:', error);
        this.notificationService.error('Error', 'Failed to load boards');
        this.loading = false;
      }
    });
  }

  createBoard(): void {
    this.router.navigate(['/boards/new']);
  }

  openBoard(board: Board): void {
    this.router.navigate(['/boards', board._id]);
  }
}