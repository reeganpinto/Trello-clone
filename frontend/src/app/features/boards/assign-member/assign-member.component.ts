import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-assign-member',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="assign-header">
      <h2 mat-dialog-title>Assign Member</h2>
      <button mat-icon-button (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      <p>Select a member to assign to this card.</p>
      <mat-spinner *ngIf="loading" diameter="30"></mat-spinner>
      <mat-list *ngIf="!loading">
        <mat-list-item *ngFor="let member of data.boardMembers" (click)="assignMember(member._id)" class="member-item">
          <img matListItemAvatar [src]="member.avatarUrl || 'https://placehold.co/40x40/EFEFEF/333333?text=' + getInitials(member.name)" alt="Avatar">
          <div matListItemTitle>{{ member.name }}</div>
          <div matListItemLine>{{ member.email }}</div>
        </mat-list-item>
      </mat-list>
    </mat-dialog-content>
  `,
  styles: [`
    .assign-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
    }
    .member-item {
      cursor: pointer;
      border-radius: 8px;
    }
    .member-item:hover {
      background-color: #f5f5f5;
    }
    mat-dialog-content {
      padding-top: 10px;
    }
    mat-spinner {
      margin: 20px auto;
      display: block;
    }
  `]
})
export class AssignMemberComponent {
  loading = false;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<AssignMemberComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { cardId: string; boardMembers: User[] }
  ) {}

  assignMember(userId: string): void {
    if (this.loading) return;
    this.loading = true;

    const updateData = {
      assignedTo: [userId] // Assigning a single user
    };

    this.apiService.updateCard(this.data.cardId, updateData).subscribe({
      next: () => {
        this.notificationService.success('Card Assigned', 'The card has been assigned to the user.');
        this.dialogRef.close(true); // Close the dialog and signal success
      },
      error: (error: any) => {
        console.error('Error assigning member:', error);
        this.notificationService.error('Assignment Failed', error.message || 'Could not assign the user.');
        this.loading = false;
      }
    });
  }

  getInitials(name: string): string {
    return name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
  }

  close(): void {
    this.dialogRef.close(false);
  }
}