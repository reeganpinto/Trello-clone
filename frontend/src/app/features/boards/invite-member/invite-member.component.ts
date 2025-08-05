import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-invite-member',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="invite-header">
      <h2 mat-dialog-title>Invite Member</h2>
      <button mat-icon-button (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content>
      <p>Enter the email address of the user you want to invite to this board.</p>
      <form [formGroup]="inviteForm" (ngSubmit)="inviteMember()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>User Email</mat-label>
          <input
            matInput
            formControlName="email"
            placeholder="e.g., user@example.com"
            type="email"
          >
          <mat-icon matSuffix>email</mat-icon>
          <mat-error *ngIf="inviteForm.get('email')?.hasError('required')">
            Email is required
          </mat-error>
          <mat-error *ngIf="inviteForm.get('email')?.hasError('email')">
            Please enter a valid email address
          </mat-error>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="close()">Cancel</button>
      <button
        mat-raised-button
        color="primary"
        (click)="inviteMember()"
        [disabled]="inviteForm.invalid || sending"
      >
        <mat-spinner diameter="20" *ngIf="sending"></mat-spinner>
        <span *ngIf="!sending">Send Invite</span>
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .invite-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
    }
    .full-width {
      width: 100%;
    }
    mat-dialog-content {
      padding-top: 10px;
    }
    mat-dialog-actions {
      padding: 16px 24px;
    }
    mat-spinner {
      margin-right: 8px;
    }
  `]
})
export class InviteMemberComponent {
  inviteForm: FormGroup;
  sending = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<InviteMemberComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { boardId: string }
  ) {
    this.inviteForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  inviteMember(): void {
    if (this.inviteForm.valid && !this.sending) {
      this.sending = true;
      const email = this.inviteForm.value.email;

      this.apiService.addMemberToBoard(this.data.boardId, { email }).subscribe({
        next: () => {
          this.notificationService.success('Invite Sent', `An invitation has been sent to ${email}.`);
          this.dialogRef.close(true); // Close the dialog and signal success
        },
        error: (error) => {
          console.error('Error inviting member:', error);
          this.notificationService.error('Invite Failed', error.message || 'Could not invite the user.');
          this.sending = false;
        }
      });
    }
  }

  close(): void {
    this.dialogRef.close(false);
  }
}