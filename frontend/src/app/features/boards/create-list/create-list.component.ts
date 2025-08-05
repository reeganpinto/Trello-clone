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
  selector: 'app-create-list',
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
    <div class="create-list-header">
      <h2 mat-dialog-title>Create New List</h2>
      <button mat-icon-button (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="create-list-content">
      <form [formGroup]="listForm" (ngSubmit)="createList()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>List Name</mat-label>
          <input
            matInput
            formControlName="name"
            placeholder="Enter list name"
            maxlength="100"
            #nameInput
          >
          <mat-icon matSuffix>list</mat-icon>
          <mat-hint align="end">{{ nameInput.value?.length || 0 }}/100</mat-hint>
          <mat-error *ngIf="listForm.get('name')?.hasError('required')">
            List name is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>WIP Limit (optional)</mat-label>
          <input
            matInput
            type="number"
            formControlName="wipLimit"
            placeholder="Work in progress limit"
            min="1"
            max="100"
          >
          <mat-icon matSuffix>warning</mat-icon>
          <mat-hint>Maximum number of cards that should be in this list</mat-hint>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Card Limit (optional)</mat-label>
          <input
            matInput
            type="number"
            formControlName="cardLimit"
            placeholder="Maximum cards allowed"
            min="1"
            max="1000"
          >
          <mat-icon matSuffix>inventory</mat-icon>
          <mat-hint>Hard limit on the number of cards in this list</mat-hint>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions class="create-list-actions">
      <button mat-button (click)="close()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="createList()"
        [disabled]="listForm.invalid || creating"
      >
        <mat-spinner diameter="20" *ngIf="creating"></mat-spinner>
        <span *ngIf="!creating">Create List</span>
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .create-list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 16px;
    }

    .create-list-content {
      width: 100%;
      min-width: 300px;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .create-list-actions {
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
    }

    mat-spinner {
      margin-right: 8px;
    }
  `]
})
export class CreateListComponent {
  listForm: FormGroup;
  creating = false;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<CreateListComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { boardId: string }
  ) {
    this.listForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      wipLimit: [null],
      cardLimit: [null]
    });
  }

  createList(): void {
    if (this.listForm.valid && !this.creating) {
      this.creating = true;
      
      const formData = this.listForm.value;
      const listData = {
        name: formData.name.trim(),
        boardId: this.data.boardId
      };

      this.apiService.createList(listData).subscribe({
        next: (list) => {
          this.notificationService.success('List Created', `${list.name} has been created`);
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error creating list:', error);
          this.notificationService.error('Creation Failed', error.message || 'Failed to create list');
          this.creating = false;
        }
      });
    }
  }

  close(): void {
    this.dialogRef.close(false);
  }
}