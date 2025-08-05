import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { Board } from '../../../core/models/board.model';

@Component({
  selector: 'app-view-members',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  template: `
    <div class="view-members-header">
      <h2 mat-dialog-title>Board Members</h2>
      <button mat-icon-button (click)="close(false)">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      <mat-list>
        <mat-list-item>
          <img matListItemAvatar [src]="owner.avatarUrl || getPlaceholderAvatar(owner.name)" [alt]="owner.name">
          <div matListItemTitle>{{ owner.name }}</div>
          <div matListItemLine>{{ owner.email }}</div>
          <span class="owner-badge" matListItemMeta>Owner</span>
        </mat-list-item>

        <mat-list-item *ngFor="let member of members">
          <img matListItemAvatar [src]="member.avatarUrl || getPlaceholderAvatar(member.name)" [alt]="member.name">
          <div matListItemTitle>{{ member.name }}</div>
          <div matListItemLine>{{ member.email }}</div>
          <button
              *ngIf="isOwner"
              mat-icon-button
              color="warn"
              matListItemMeta
              (click)="removeMember(member._id)"
              matTooltip="Remove Member"
            >
            <mat-icon>person_remove</mat-icon>
          </button>
        </mat-list-item>
      </mat-list>
    </mat-dialog-content>
  `,
  styles: [`
    .view-members-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
    }
    .owner-badge {
      font-size: 12px;
      font-weight: 500;
      padding: 4px 8px;
      border-radius: 12px;
      background-color: #e0e0e0;
      color: #333;
    }
  `]
})
export class ViewMembersComponent implements OnInit {
  board: Board;
  isOwner = false;
  currentUserId: string | null = null;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private authService: AuthService,
    public dialogRef: MatDialogRef<ViewMembersComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { board: Board }
  ) {
    this.board = data.board;
  }

  get owner(): User {
    // First, cast to 'unknown', then to 'User' to bypass the strict type check.
    return this.board.ownerId as unknown as User;
  }

  get members(): User[] {
    // Do the same for the members array.
    return this.board.members as unknown as User[];
  }

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    this.currentUserId = currentUser ? currentUser._id : null;
    
    this.isOwner = this.currentUserId === this.owner._id;
  }

  removeMember(memberId: string): void {
    if (confirm('Are you sure you want to remove this member from the board?')) {
      this.apiService.removeMemberFromBoard(this.board._id, memberId).subscribe({
        next: () => {
          this.notificationService.success('Member Removed', 'The user has been removed from the board.');
          this.dialogRef.close(true);
        },
        error: (error: any) => {
          console.error('Error removing member:', error);
          this.notificationService.error('Removal Failed', error.message || 'Could not remove the member.');
        }
      });
    }
  }

  getPlaceholderAvatar(name: string): string {
    const initials = name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
    return `https://placehold.co/40x40/EFEFEF/333333?text=${initials}`;
  }

  close(wasChanged: boolean): void {
    this.dialogRef.close(wasChanged);
  }
}