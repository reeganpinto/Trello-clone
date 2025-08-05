import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { ApiService } from '../../../core/services/api.service';
import { SocketService } from '../../../core/services/socket.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Board, List, Card } from '../../../core/models/board.model';
import { CardDetailComponent } from '../card-detail/card-detail.component';
import { CreateListComponent } from '../create-list/create-list.component';
import { CreateCardComponent } from '../create-card/create-card.component';
import { InviteMemberComponent } from '../invite-member/invite-member.component';
import { ViewMembersComponent } from '../view-members/view-members.component';

@Component({
  selector: 'app-board-detail',
  standalone: true,
  imports: [
    CommonModule,
    DragDropModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDialogModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule
  ],
  template: `
    <div class="board-container" *ngIf="board" [style.background]="board.backgroundColor">
      <!-- Board Header -->
      <div class="board-header">
        <div class="header-left">
          <button mat-icon-button (click)="goBack()" class="back-button">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <h1 class="board-title">{{ board.name }}</h1>
          <mat-icon *ngIf="board.starred" class="star-icon">star</mat-icon>
          <mat-chip-set *ngIf="board.isPublic">
            <mat-chip>Public</mat-chip>
          </mat-chip-set>
        </div>

        <div class="header-right">
          <!-- Real-time connection status -->
          <mat-icon 
            class="connection-status" 
            [class.connected]="socketConnected$ | async"
            [class.disconnected]="!(socketConnected$ | async)"
            [title]="(socketConnected$ | async) ? 'Connected' : 'Disconnected'"
          >
            {{ (socketConnected$ | async) ? 'wifi' : 'wifi_off' }}
          </mat-icon>

          <!-- Board actions menu -->
          <button mat-icon-button [matMenuTriggerFor]="boardMenu">
            <mat-icon>more_vert</mat-icon>
          </button>
          <mat-menu #boardMenu="matMenu">
            <button mat-menu-item (click)="editBoard()">
              <mat-icon>edit</mat-icon>
              Edit Board
            </button>
            <button mat-menu-item (click)="inviteMembers()">
              <mat-icon>person_add</mat-icon>
              Invite Members
            </button>
            <button mat-menu-item (click)="viewMembers()">
              <mat-icon>people</mat-icon>
              View Members
            </button>
            <mat-divider></mat-divider>
            <button mat-menu-item (click)="deleteBoard()" class="danger-item">
              <mat-icon>delete</mat-icon>
              Delete Board
            </button>
          </mat-menu>
        </div>
      </div>

      <!-- Board Description -->
      <div class="board-description" *ngIf="board.description">
        <p>{{ board.description }}</p>
      </div>

      <!-- Lists Container -->
      <div 
        class="lists-container"
        cdkDropList
        cdkDropListGroup cdkDropListOrientation="horizontal"
        [cdkDropListData]="board.lists || []"
        (cdkDropListDropped)="dropList($event)"
      >
        <!-- List Cards -->
        <div 
          *ngFor="let list of board.lists; trackBy: trackByListId"
          class="list-container"
          cdkDrag
        >
          <mat-card class="list-card">
            <!-- List Header -->
            <mat-card-header class="list-header">
              <div class="list-title-section">
                <mat-card-title class="list-title">{{ list.name }}</mat-card-title>
                <span class="card-count">({{ list.cards?.length || 0 }})</span>
                <mat-icon *ngIf="list.wipLimit && (list.cards?.length || 0) > list.wipLimit" 
                         class="wip-warning" 
                         title="WIP Limit Exceeded">
                  warning
                </mat-icon>
              </div>
              
              <button mat-icon-button [matMenuTriggerFor]="listMenu">
                <mat-icon>more_vert</mat-icon>
              </button>
              
              <mat-menu #listMenu="matMenu">
                <button mat-menu-item (click)="editList(list)">
                  <mat-icon>edit</mat-icon>
                  Edit List
                </button>
                <button mat-menu-item (click)="archiveList(list)">
                  <mat-icon>archive</mat-icon>
                  Archive List
                </button>
                <mat-divider></mat-divider>
                <button mat-menu-item (click)="deleteList(list)" class="danger-item">
                  <mat-icon>delete</mat-icon>
                  Delete List
                </button>
              </mat-menu>
            </mat-card-header>

            <!-- Cards Drop Zone -->
            <mat-card-content class="list-content">
              <div 
                class="cards-container"
                cdkDropList
                [cdkDropListData]="list.cards || []"
                [id]="'list-' + list._id"
                (cdkDropListDropped)="dropCard($event)"
              >
                <!-- Card Items -->
                <div 
                  *ngFor="let card of list.cards; trackBy: trackByCardId"
                  class="card-item"
                  cdkDrag
                  (click)="openCard(card)"
                >
                  <div class="card-content">
                    <!-- Card Labels -->
                    <div class="card-labels" *ngIf="card.labels && card.labels.length > 0">
                      <span 
                        *ngFor="let label of card.labels"
                        class="label-chip"
                        [style.background-color]="label.color"
                      >
                        {{ label.name }}
                      </span>
                    </div>

                    <!-- Card Title -->
                    <h4 class="card-title">{{ card.title }}</h4>

                    <!-- Card Meta Info -->
                    <div class="card-meta" *ngIf="hasCardMeta(card)">
                      <!-- Due Date -->
                      <span class="due-date" *ngIf="card.dueDate" [class.overdue]="card.isOverdue">
                        <mat-icon>schedule</mat-icon>
                        {{ card.dueDate | date:'MMM d' }}
                      </span>

                      <!-- Comments Count -->
                      <span class="comment-count" *ngIf="card.commentCount && card.commentCount > 0">
                        <mat-icon>comment</mat-icon>
                        {{ card.commentCount }}
                      </span>

                      <!-- Attachments Count -->
                      <span class="attachment-count" *ngIf="card.attachmentCount && card.attachmentCount > 0">
                        <mat-icon>attach_file</mat-icon>
                        {{ card.attachmentCount }}
                      </span>

                      <!-- Checklist Progress -->
                      <span class="checklist-progress" *ngIf="card.checklistProgress !== undefined && card.checklist && card.checklist.length > 0">
                        <mat-icon>checklist</mat-icon>
                        {{ getCompletedChecklistItems(card) }}/{{ card.checklist.length }}
                      </span>
                    </div>

                    <!-- Card Assignees -->
                    <div class="card-assignees" *ngIf="card.assignedUsers && card.assignedUsers.length > 0">
                      <div 
                        *ngFor="let user of card.assignedUsers.slice(0, 3)"
                        class="assignee-avatar"
                        [title]="user.name"
                      >
                        <img 
                          *ngIf="user.avatarUrl" 
                          [src]="user.avatarUrl" 
                          [alt]="user.name"
                        >
                        <span *ngIf="!user.avatarUrl" class="avatar-initials">
                          {{ getInitials(user.name) }}
                        </span>
                      </div>
                      <span *ngIf="card.assignedUsers.length > 3" class="more-assignees">
                        +{{ card.assignedUsers.length - 3 }}
                      </span>
                    </div>

                    <!-- Priority Indicator -->
                    <div class="priority-indicator" [class]="'priority-' + card.priority" *ngIf="card.priority !== 'medium'">
                      <mat-icon>{{ getPriorityIcon(card.priority) }}</mat-icon>
                    </div>
                  </div>
                </div>

                <!-- Add Card Button -->
                <button 
                  mat-stroked-button 
                  class="add-card-btn"
                  (click)="createCard(list)"
                >
                  <mat-icon>add</mat-icon>
                  Add a card
                </button>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Add List Button -->
        <div class="add-list-container">
          <button 
            mat-raised-button 
            class="add-list-btn"
            (click)="createList()"
          >
            <mat-icon>add</mat-icon>
            Add another list
          </button>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div class="loading-container" *ngIf="loading">
      <mat-spinner diameter="50"></mat-spinner>
      <p>Loading board...</p>
    </div>

    <!-- Error State -->
    <div class="error-container" *ngIf="error">
      <mat-icon class="error-icon">error</mat-icon>
      <h2>Failed to load board</h2>
      <p>{{ error }}</p>
      <button mat-raised-button color="primary" (click)="loadBoard()">
        Try Again
      </button>
    </div>
  `,
  styles: [`
    .board-container {
      min-height: 100vh;
      padding: 16px;
      color: white;
      display: flex;
      flex-direction: column;
    }

    .board-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      background: rgba(0, 0, 0, 0.2);
      padding: 12px 16px;
      border-radius: 8px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .back-button {
      color: white;
    }

    .board-title {
      font-size: 24px;
      font-weight: 500;
      margin: 0;
      color: white;
    }

    .star-icon {
      color: #ffd700;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .connection-status {
      font-size: 18px;
    }

    .connection-status.connected {
      color: #4caf50;
    }

    .connection-status.disconnected {
      color: #f44336;
    }

    .board-description {
      background: rgba(0, 0, 0, 0.1);
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 16px;
    }

    .board-description p {
      margin: 0;
      opacity: 0.9;
    }

    .lists-container {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 16px;
      flex: 1;
    }

    .list-container {
      min-width: 300px;
      flex-shrink: 0;
    }

    .list-card {
      background: #f8f9fa;
      color: #333;
      height: fit-content;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
    }

    .list-header {
      padding: 8px 16px;
      border-bottom: 1px solid #e0e0e0;
    }

    .list-title-section {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .list-title {
      font-size: 16px;
      font-weight: 500;
      margin: 0;
    }

    .card-count {
      font-size: 12px;
      color: #666;
    }

    .wip-warning {
      color: #f44336;
      font-size: 18px;
    }

    .list-content {
      padding: 8px;
      flex: 1;
      overflow-y: auto;
    }

    .cards-container {
      min-height: 100px;
    }

    .card-item {
      margin-bottom: 8px;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .card-item:hover {
      transform: translateY(-1px);
    }

    .card-content {
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 12px;
      position: relative;
    }

    .card-labels {
      display: flex;
      gap: 4px;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }

    .label-chip {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 4px;
      color: white;
      font-weight: 500;
    }

    .card-title {
      font-size: 14px;
      font-weight: 500;
      margin: 0 0 8px 0;
      line-height: 1.3;
      color: #333;
    }

    .card-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 11px;
      color: #666;
    }

    .card-meta > span {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .card-meta mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .due-date.overdue {
      color: #f44336;
      background: #ffebee;
      padding: 2px 4px;
      border-radius: 4px;
    }

    .card-assignees {
      display: flex;
      align-items: center;
      gap: 4px;
      margin-bottom: 4px;
    }

    .assignee-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      overflow: hidden;
      border: 2px solid white;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      background: #e0e0e0;
    }

    .assignee-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-initials {
      font-size: 10px;
      font-weight: 500;
      color: #666;
    }

    .more-assignees {
      font-size: 10px;
      color: #666;
      margin-left: 4px;
    }

    .priority-indicator {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .priority-indicator mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }

    .priority-indicator.priority-high {
      background: #f44336;
      color: white;
    }

    .priority-indicator.priority-urgent {
      background: #9c27b0;
      color: white;
    }

    .priority-indicator.priority-low {
      background: #4caf50;
      color: white;
    }

    .add-card-btn {
      width: 100%;
      justify-content: flex-start;
      color: #666;
      border-color: #e0e0e0;
      margin-top: 8px;
    }

    .add-card-btn:hover {
      background: #f5f5f5;
    }

    .add-list-container {
      min-width: 280px;
      flex-shrink: 0;
    }

    .add-list-btn {
      width: 100%;
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border: 2px dashed rgba(255, 255, 255, 0.5);
      padding: 16px;
      height: 100px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .add-list-btn:hover {
      background: rgba(255, 255, 255, 0.3);
    }

    .loading-container, .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 60vh;
      text-align: center;
      color: #666;
    }

    .error-icon {
      font-size: 48px;
      color: #f44336;
      margin-bottom: 16px;
    }

    .danger-item {
      color: #f44336;
    }

    .cdk-drag-dragging {
     opacity: 0 !important;
    }

    .cdk-drag-preview {
      box-sizing: border-box;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
      transform: rotate(2deg);
    }

    .cdk-drag-placeholder {
   opacity: 0.5;
   border: 2px dashed #ccc;
   border-radius: 8px;
   background-color: rgba(255, 255, 255, 0.2);
   transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
   }

    .cdk-drop-list-dragging .card-item:not(.cdk-drag-placeholder) {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }

    @media (max-width: 768px) {
      .board-container {
        padding: 8px;
      }

      .board-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .header-left {
        width: 100%;
      }

      .list-container {
        min-width: 280px;
      }
    }
  `]
})
export class BoardDetailComponent implements OnInit, OnDestroy {
  boardId: string;
  board: Board | null = null;
  loading = true;
  error: string | null = null;
  socketConnected$ = this.socketService.isConnected$;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private apiService: ApiService,
    private socketService: SocketService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {
    this.boardId = this.route.snapshot.params['id'];
  }

  ngOnInit(): void {
    this.loadBoard();
    this.setupRealTimeListeners();
    
    // Join board room for real-time updates
    this.socketService.joinBoard(this.boardId);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Leave board room
    if (this.boardId) {
      this.socketService.leaveBoard(this.boardId);
    }
  }

  loadBoard(): void {
    this.loading = true;
    this.error = null;
    
    this.apiService.getBoard(this.boardId).subscribe({
      next: (board) => {
        this.board = board;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading board:', error);
        this.error = error.message || 'Failed to load board';
        this.loading = false;
      }
    });
  }

  private setupRealTimeListeners(): void {
    // Listen for real-time board updates
    this.socketService.onBoardUpdate()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (data.board._id === this.boardId) {
          this.board = { ...this.board, ...data.board };
        }
      });

    // Listen for list updates
    this.socketService.onListCreated()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (this.board && data.list.boardId === this.boardId) {
          this.board.lists = [...(this.board.lists || []), data.list];
        }
      });

    this.socketService.onListDeleted()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (this.board && this.board.lists) {
          this.board.lists = this.board.lists.filter(list => list._id !== data.listId);
        }
      });

    // Listen for card updates
    this.socketService.onCardCreated()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (this.board && this.board.lists && data.card.boardId === this.boardId) {
          const list = this.board.lists.find(l => l._id === data.card.listId);
          if (list) {
            list.cards = [...(list.cards || []), data.card];
          }
        }
      });

    this.socketService.onCardMoved()
      .pipe(takeUntil(this.destroy$))
      .subscribe((data) => {
        if (this.board && this.board.lists && data.boardId === this.boardId) {
          this.handleRealTimeCardMove(data);
        }
      });
  }

  private handleRealTimeCardMove(data: any): void {
    if (!this.board?.lists) return;

    const sourceList = this.board.lists.find(l => l._id === data.oldListId);
    const targetList = this.board.lists.find(l => l._id === data.newListId);

    if (sourceList && targetList) {
      // Remove card from source list
      const cardIndex = sourceList.cards?.findIndex(c => c._id === data.cardId) ?? -1;
      if (cardIndex >= 0 && sourceList.cards) {
        const [card] = sourceList.cards.splice(cardIndex, 1);
        
        // Add card to target list at new position
        if (!targetList.cards) targetList.cards = [];
        targetList.cards.splice(data.newPosition, 0, card);
      }
    }
  }

  // Drag & Drop handlers
  dropList(event: CdkDragDrop<any>): void {
    if (!this.board?.lists) return;

    moveItemInArray(this.board.lists, event.previousIndex, event.currentIndex);
    
    // TODO: Send list reorder to backend
    const listOrder = this.board.lists.map(list => list._id);
    this.socketService.emitListReorder(this.boardId, listOrder);
  }

  dropCard(event: CdkDragDrop<Card[]>) {
  // First, handle the UI update instantly.
  if (event.previousContainer === event.container) {
    // Move the card within the same list's array.
    moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
  } else {
    // Transfer the card from the old list's array to the new list's array.
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
  }

  // Now, get the necessary data for the API call.
  const movedCard = event.container.data[event.currentIndex];
  const targetListId = event.container.id.replace('list-', ''); // Get the clean list ID
  const newPosition = event.currentIndex;

  // Finally, call the API to save the change to the database.
  this.apiService.moveCard(movedCard._id, targetListId, newPosition).subscribe({
    next: () => {
      this.notificationService.info('Card Moved', `"${movedCard.title}" has been moved.`);
    },
    error: (err) => {
      console.error('Error moving card:', err);
      this.notificationService.error('Move Failed', 'Could not save the card\'s new position.');
      // If the save fails, reload the board to revert the optimistic UI update.
      this.loadBoard(); 
    }
  });
}

  // UI Actions
  openCard(card: Card): void {
    const dialogRef = this.dialog.open(CardDetailComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: { card, board: this.board }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Refresh board if card was updated
        this.loadBoard();
      }
    });
  }

  createList(): void {
    const dialogRef = this.dialog.open(CreateListComponent, {
      width: '400px',
      data: { boardId: this.boardId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // List will be added via real-time update
      }
    });
  }

  createCard(list: List): void {
    const dialogRef = this.dialog.open(CreateCardComponent, {
      width: '600px',
      data: { listId: list._id, boardId: this.boardId }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // Card will be added via real-time update
      }
    });
  }

  editBoard(): void {
    // TODO: Implement edit board dialog
    this.notificationService.info('Coming Soon', 'Edit board functionality will be added');
  }

  editList(list: List): void {
    // TODO: Implement edit list dialog
    this.notificationService.info('Coming Soon', 'Edit list functionality will be added');
  }

  deleteList(list: List): void {
    if (confirm(`Are you sure you want to delete "${list.name}"? This action cannot be undone.`)) {
      this.apiService.deleteList(list._id).subscribe({
        next: () => {
          this.notificationService.success('List Deleted', `${list.name} has been deleted`);
        },
        error: (error) => {
          console.error('Error deleting list:', error);
          this.notificationService.error('Delete Failed', error.message || 'Failed to delete list');
        }
      });
    }
  }

  archiveList(list: List): void {
    this.apiService.archiveList(list._id, true).subscribe({
      next: () => {
        this.notificationService.success('List Archived', `${list.name} has been archived`);
        this.loadBoard(); // Refresh to remove archived list
      },
      error: (error) => {
        console.error('Error archiving list:', error);
        this.notificationService.error('Archive Failed', error.message || 'Failed to archive list');
      }
    });
  }

  deleteBoard(): void {
    if (confirm(`Are you sure you want to delete "${this.board?.name}"? This action cannot be undone.`)) {
      this.apiService.deleteBoard(this.boardId).subscribe({
        next: () => {
          this.notificationService.success('Board Deleted', 'Board has been deleted');
          this.router.navigate(['/boards']);
        },
        error: (error) => {
          console.error('Error deleting board:', error);
          this.notificationService.error('Delete Failed', error.message || 'Failed to delete board');
        }
      });
    }
  }

  inviteMembers(): void {
    const dialogRef = this.dialog.open(InviteMemberComponent, {
      width: '400px',
      data: { boardId: this.board?._id } // Pass the current board's ID to the dialog
    });

   dialogRef.afterClosed().subscribe(result => {
     if (result) {
        // If a member was successfully added, refresh the board to show them
        this.loadBoard();
      }
    });
 }
 viewMembers(): void {
    if (!this.board) return;

    const dialogRef = this.dialog.open(ViewMembersComponent, {
      width: '400px',
      data: { board: this.board } // Pass the full board object
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        // If a member was removed, refresh the board
        this.loadBoard();
      }
    });
  }

  // viewMembers(): void {
  //   // TODO: Implement view members dialog
  //   this.notificationService.info('Coming Soon', 'View members functionality will be added');
  // }

  goBack(): void {
    this.router.navigate(['/boards']);
  }

  // Helper methods
  trackByListId(index: number, list: List): string {
    return list._id;
  }

  trackByCardId(index: number, card: Card): string {
    return card._id;
  }

  hasCardMeta(card: Card): boolean {
    return !!(card.dueDate || 
             (card.commentCount && card.commentCount > 0) || 
             (card.attachmentCount && card.attachmentCount > 0) ||
             (card.checklist && card.checklist.length > 0));
  }

  getCompletedChecklistItems(card: Card): number {
    return card.checklist?.filter(item => item.completed).length || 0;
  }

  getInitials(name: string): string {
    return name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
  }

  getPriorityIcon(priority: string): string {
    switch (priority) {
      case 'urgent':
        return 'priority_high';
      case 'high':
        return 'keyboard_arrow_up';
      case 'low':
        return 'keyboard_arrow_down';
      default:
        return 'remove';
    }
  }
}