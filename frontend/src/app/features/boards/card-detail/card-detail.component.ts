import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Card } from '../../../core/models/board.model';
import { AssignMemberComponent } from '../assign-member/assign-member.component';
import { Board } from '../../../core/models/board.model';

@Component({
  selector: 'app-card-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatChipsModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="card-detail-header">
      <div class="header-content">
        <mat-icon class="card-icon">credit_card</mat-icon>
        <h2 mat-dialog-title>{{ data.card.title }}</h2>
      </div>
      <button mat-icon-button (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="card-detail-content">
      <form [formGroup]="cardForm" (ngSubmit)="saveCard()">
        <!-- Card Title -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" placeholder="Card title">
          <mat-icon matSuffix>title</mat-icon>
        </mat-form-field>

        <!-- Card Description -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea 
            matInput 
            formControlName="description" 
            placeholder="Add a more detailed description..."
            rows="4"
          ></textarea>
          <mat-icon matSuffix>description</mat-icon>
        </mat-form-field>

        <!-- Priority and Due Date Row -->
        <div class="form-row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Priority</mat-label>
            <mat-select formControlName="priority">
              <mat-option value="low">
                <mat-icon class="priority-icon low">keyboard_arrow_down</mat-icon>
                Low
              </mat-option>
              <mat-option value="medium">
                <mat-icon class="priority-icon medium">remove</mat-icon>
                Medium
              </mat-option>
              <mat-option value="high">
                <mat-icon class="priority-icon high">keyboard_arrow_up</mat-icon>
                High
              </mat-option>
              <mat-option value="urgent">
                <mat-icon class="priority-icon urgent">priority_high</mat-icon>
                Urgent
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Due Date</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="dueDate">
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </div>

        <!-- Time Estimates Row -->
        <div class="form-row">
          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Estimated Hours</mat-label>
            <input matInput type="number" formControlName="estimatedHours" min="0">
            <mat-icon matSuffix>schedule</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="half-width">
            <mat-label>Actual Hours</mat-label>
            <input matInput type="number" formControlName="actualHours" min="0">
            <mat-icon matSuffix>timer</mat-icon>
          </mat-form-field>
        </div>

        <!-- Completion Status -->
        <div class="form-row">
          <mat-checkbox formControlName="completed">
            Mark as completed
          </mat-checkbox>
        </div>

        <!-- Labels Section -->
        <div class="labels-section">
          <h3>Labels</h3>
          <div class="current-labels">
            <mat-chip-set>
              <mat-chip 
                *ngFor="let label of currentLabels"
                [style.background-color]="label.color"
                [style.color]="getContrastColor(label.color)"
                (removed)="removeLabel(label)"
              >
                {{ label.name }}
                <mat-icon matChipRemove>cancel</mat-icon>
              </mat-chip>
            </mat-chip-set>
          </div>
          <button type="button" mat-stroked-button (click)="showLabelEditor = !showLabelEditor">
            <mat-icon>add</mat-icon>
            Add Label
          </button>
          
          <!-- Label Editor -->
          <div class="label-editor" *ngIf="showLabelEditor">
            <div class="label-form">
              <mat-form-field appearance="outline">
                <mat-label>Label Name</mat-label>
                <input matInput [(ngModel)]="newLabel.name" placeholder="Enter label name">
              </mat-form-field>
              <div class="color-picker">
                <button
                  *ngFor="let color of labelColors"
                  type="button"
                  class="color-option"
                  [style.background-color]="color"
                  [class.selected]="newLabel.color === color"
                  (click)="newLabel.color = color"
                ></button>
              </div>
              <div class="label-actions">
                <button type="button" mat-button (click)="showLabelEditor = false">Cancel</button>
                <button type="button" mat-raised-button color="primary" (click)="addLabel()">Add</button>
              </div>
            </div>
          </div>
        </div>

        <div class="assignees-section">
          <h3>Assigned Members</h3>
          <button type="button" mat-stroked-button (click)="openAssignMemberDialog()">
            <mat-icon>person_add</mat-icon>
            Assign a member
          </button>
        </div>

        <!-- Comments Section -->
        <div class="comments-section">
          <h3>Comments</h3>
          <div class="comment-list">
            <div *ngFor="let comment of data.card.comments" class="comment-item">
              <div class="comment-avatar">
                <img 
                  *ngIf="comment.user?.avatarUrl" 
                                    [src]="comment.user?.avatarUrl"
                  [alt]="comment.user?.name"
                >
                <span *ngIf="!comment.user?.avatarUrl" class="avatar-initials">
                  {{ getInitials(comment.user?.name || 'U') }}
                </span>
              </div>
              <div class="comment-content">
                <div class="comment-header">
                  <span class="comment-author">{{ comment.user?.name || 'Unknown User' }}</span>
                  <span class="comment-date">{{ comment.createdAt | date:'short' }}</span>
                </div>
                <p class="comment-text">{{ comment.text }}</p>
              </div>
            </div>
          </div>

          <!-- Add Comment -->
          <div class="add-comment">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Add a comment</mat-label>
              <textarea 
                matInput 
                [(ngModel)]="newComment"
                placeholder="Write a comment..."
                rows="2"
              ></textarea>
            </mat-form-field>
            <button 
              type="button" 
              mat-raised-button 
              color="primary" 
              (click)="addComment()"
              [disabled]="!newComment.trim()"
            >
              Comment
            </button>
          </div>
        </div>

        <!-- Checklist Section -->
        <div class="checklist-section">
          <h3>Checklist</h3>
          <div class="checklist-progress" *ngIf="data.card.checklist && data.card.checklist.length > 0">
            <span>{{ getCompletedCount() }}/{{ data.card.checklist.length }} completed</span>
            <div class="progress-bar">
              <div 
                class="progress-fill" 
                [style.width.%]="getProgressPercentage()"
              ></div>
            </div>
          </div>

          <div class="checklist-items">
            <div *ngFor="let item of data.card.checklist; let i = index" class="checklist-item">
              <mat-checkbox 
                [checked]="item.completed"
                (change)="toggleChecklistItem(item._id, $event.checked)"
              >
                {{ item.text }}
              </mat-checkbox>
            </div>
          </div>

          <!-- Add Checklist Item -->
          <div class="add-checklist-item" *ngIf="showChecklistInput">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Add checklist item</mat-label>
              <input matInput [(ngModel)]="newChecklistItem" placeholder="Enter item text">
            </mat-form-field>
            <div class="checklist-actions">
              <button type="button" mat-button (click)="showChecklistInput = false">Cancel</button>
              <button 
                type="button" 
                mat-raised-button 
                color="primary" 
                (click)="addChecklistItem()"
                [disabled]="!newChecklistItem.trim()"
              >
                Add
              </button>
            </div>
          </div>

          <button 
            *ngIf="!showChecklistInput"
            type="button" 
            mat-stroked-button 
            (click)="showChecklistInput = true"
          >
            <mat-icon>add</mat-icon>
            Add checklist item
          </button>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions class="card-detail-actions">
      <button mat-button (click)="close()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="saveCard()"
        [disabled]="cardForm.invalid || saving"
      >
        <mat-spinner diameter="20" *ngIf="saving"></mat-spinner>
        <span *ngIf="!saving">Save Changes</span>
      </button>
      <button 
        mat-button 
        color="warn" 
        (click)="deleteCard()"
        [disabled]="saving"
      >
        Delete Card
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .card-detail-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 16px;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .card-icon {
      color: #666;
    }

    .card-detail-content {
      max-height: 70vh;
      overflow-y: auto;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .half-width {
      width: calc(50% - 8px);
    }

    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .priority-icon {
      margin-right: 8px;
      vertical-align: middle;
    }

    .priority-icon.low {
      color: #4caf50;
    }

    .priority-icon.medium {
      color: #ff9800;
    }

    .priority-icon.high {
      color: #f44336;
    }

    .priority-icon.urgent {
      color: #9c27b0;
    }

    .labels-section, .comments-section, .checklist-section {
      margin: 24px 0;
      padding: 16px 0;
      border-top: 1px solid #f0f0f0;
    }

    .labels-section h3, .comments-section h3, .checklist-section h3 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 500;
      color: #333;
    }

    .current-labels {
      margin-bottom: 16px;
    }

    .label-editor {
      margin-top: 16px;
      padding: 16px;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .label-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .color-picker {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .color-option {
      width: 32px;
      height: 32px;
      border: 2px solid transparent;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
    }

    .color-option:hover {
      transform: scale(1.1);
    }

    .color-option.selected {
      border-color: #1976d2;
      transform: scale(1.1);
    }

    .label-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }

    .comment-list {
      margin-bottom: 16px;
    }

    .comment-item {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
    }

    .comment-avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      overflow: hidden;
      background: #e0e0e0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .comment-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .avatar-initials {
      font-size: 12px;
      font-weight: 500;
      color: #666;
    }

    .comment-content {
      flex: 1;
    }

    .comment-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 4px;
    }

    .comment-author {
      font-weight: 500;
      font-size: 14px;
      color: #333;
    }

    .comment-date {
      font-size: 12px;
      color: #666;
    }

    .comment-text {
      margin: 0;
      font-size: 14px;
      line-height: 1.4;
      color: #555;
    }

    .add-comment {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .checklist-progress {
      margin-bottom: 16px;
    }

    .progress-bar {
      width: 100%;
      height: 8px;
      background: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 4px;
    }

    .progress-fill {
      height: 100%;
      background: #4caf50;
      transition: width 0.3s ease;
    }

    .checklist-items {
      margin-bottom: 16px;
    }

    .checklist-item {
      margin-bottom: 8px;
    }

    .add-checklist-item {
      margin-bottom: 16px;
    }

    .checklist-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 8px;
    }

    .card-detail-actions {
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
    }

    mat-spinner {
      margin-right: 8px;
    }

    @media (max-width: 600px) {
      .form-row {
        flex-direction: column;
      }

      .half-width {
        width: 100%;
      }
    }
  `]
})
export class CardDetailComponent implements OnInit {
  cardForm: FormGroup;
  saving = false;
  showLabelEditor = false;
  showChecklistInput = false;
  newComment = '';
  newChecklistItem = '';
  currentLabels: any[] = [];
  newLabel = { name: '', color: '#2196f3' };
  board: Board | null = null;

  labelColors = [
    '#2196f3', '#4caf50', '#ff9800', '#f44336', '#9c27b0', 
    '#607d8b', '#795548', '#ff5722', '#cddc39', '#00bcd4'
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<CardDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { card: Card; board: Board }
  ) {
    this.cardForm = this.fb.group({
      title: [data.card.title],
      description: [data.card.description || ''],
      priority: [data.card.priority || 'medium'],
      dueDate: [data.card.dueDate ? new Date(data.card.dueDate) : null],
      estimatedHours: [data.card.estimatedHours],
      actualHours: [data.card.actualHours],
      completed: [data.card.completed || false]
    });

    this.currentLabels = [...(data.card.labels || [])];
  }

  ngOnInit(): void {
    // Load full card details if needed
    this.loadCardDetails();
    this.loadBoardDetails();
  }
  loadBoardDetails(): void {
    this.apiService.getBoard(this.data.board._id).subscribe({
    next: (board) => {
      this.board = board; // Store the full board object
    },
    error: (err) => {
      console.error('Failed to load board details for members list', err);
      this.notificationService.error('Error', 'Could not load board members.');
    }
    });
  }
  openAssignMemberDialog(): void {
    if (!this.board || !this.board.members) {
      this.notificationService.error('Error', 'Board members not loaded yet.');
      return;
    }

   const dialogRef = this.dialog.open(AssignMemberComponent, {
      width: '400px',
      data: {
        cardId: this.data.card._id,
        boardMembers: this.data.board.members // Pass the real list of members
      }
    });

    dialogRef.afterClosed().subscribe(result => {
     if (result) {
       // If a member was assigned, reload the card to show the changes
       this.loadCardDetails();
      }
    }); 
  }

  private loadCardDetails(): void {
    this.apiService.getCard(this.data.card._id).subscribe({
      next: (card) => {
        this.data.card = card;
        this.currentLabels = [...(card.labels || [])];
      },
      error: (error) => {
        console.error('Error loading card details:', error);
      }
    });
  }

  saveCard(): void {
    if (this.cardForm.valid && !this.saving) {
      this.saving = true;
      
      const formData = this.cardForm.value;
      const updateData = {
        ...formData,
        labels: this.currentLabels
      };

      this.apiService.updateCard(this.data.card._id, updateData).subscribe({
        next: (card) => {
          this.notificationService.success('Card Updated', 'Card has been updated successfully');
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error updating card:', error);
          this.notificationService.error('Update Failed', error.message || 'Failed to update card');
          this.saving = false;
        }
      });
    }
  }

  deleteCard(): void {
    if (confirm('Are you sure you want to delete this card? This action cannot be undone.')) {
      this.saving = true;
      
      this.apiService.deleteCard(this.data.card._id).subscribe({
        next: () => {
          this.notificationService.success('Card Deleted', 'Card has been deleted');
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error deleting card:', error);
          this.notificationService.error('Delete Failed', error.message || 'Failed to delete card');
          this.saving = false;
        }
      });
    }
  }

  addLabel(): void {
    if (this.newLabel.name.trim()) {
      this.currentLabels.push({ ...this.newLabel });
      this.newLabel = { name: '', color: '#2196f3' };
      this.showLabelEditor = false;
    }
  }

  removeLabel(label: any): void {
    const index = this.currentLabels.indexOf(label);
    if (index >= 0) {
      this.currentLabels.splice(index, 1);
    }
  }

  addComment(): void {
    if (this.newComment.trim()) {
      this.apiService.addComment(this.data.card._id, { text: this.newComment }).subscribe({
        next: () => {
          this.newComment = '';
          this.loadCardDetails(); // Refresh to show new comment
        },
        error: (error) => {
          console.error('Error adding comment:', error);
          this.notificationService.error('Comment Failed', 'Failed to add comment');
        }
      });
    }
  }

  addChecklistItem(): void {
    if (this.newChecklistItem.trim()) {
      // TODO: Implement add checklist item API call
      this.newChecklistItem = '';
      this.showChecklistInput = false;
      this.notificationService.info('Coming Soon', 'Checklist functionality will be implemented');
    }
  }

  toggleChecklistItem(itemId: string, completed: boolean): void {
    // TODO: Implement toggle checklist item API call
    this.notificationService.info('Coming Soon', 'Checklist functionality will be implemented');
  }

  getCompletedCount(): number {
    return this.data.card.checklist?.filter(item => item.completed).length || 0;
  }

  getProgressPercentage(): number {
    const total = this.data.card.checklist?.length || 0;
    if (total === 0) return 0;
    return (this.getCompletedCount() / total) * 100;
  }

  getInitials(name: string): string {
    return name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
  }

  getContrastColor(hexColor: string): string {
    // Simple contrast calculation
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#000000' : '#ffffff';
  }

  close(): void {
    this.dialogRef.close(false);
  }
}