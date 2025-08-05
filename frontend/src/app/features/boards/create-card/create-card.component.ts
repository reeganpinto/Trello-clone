import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-create-card',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="create-card-header">
      <h2 mat-dialog-title>Create New Card</h2>
      <button mat-icon-button (click)="close()">
        <mat-icon>close</mat-icon>
      </button>
    </div>

    <mat-dialog-content class="create-card-content">
      <form [formGroup]="cardForm" (ngSubmit)="createCard()">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Card Title</mat-label>
          <input
            matInput
            formControlName="title"
            placeholder="Enter card title"
            maxlength="200"
            #titleInput
          >
          <mat-icon matSuffix>credit_card</mat-icon>
          <mat-hint align="end">{{ titleInput.value?.length || 0 }}/200</mat-hint>
          <mat-error *ngIf="cardForm.get('title')?.hasError('required')">
            Card title is required
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description (optional)</mat-label>
          <textarea
            matInput
            formControlName="description"
            placeholder="Add a more detailed description..."
            rows="3"
            maxlength="2000"
            #descInput
          ></textarea>
          <mat-icon matSuffix>description</mat-icon>
          <mat-hint align="end">{{ descInput.value?.length || 0 }}/2000</mat-hint>
        </mat-form-field>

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
            <mat-label>Due Date (optional)</mat-label>
            <input matInput [matDatepicker]="picker" formControlName="dueDate">
            <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
            <mat-datepicker #picker></mat-datepicker>
          </mat-form-field>
        </div>

        <!-- Quick Labels -->
        <div class="labels-section">
          <label class="section-label">Quick Labels</label>
          <div class="quick-labels">
            <button
              *ngFor="let label of quickLabels"
              type="button"
              mat-chip-outlined
              [style.background-color]="selectedLabels.includes(label) ? label.color : 'transparent'"
              [style.color]="selectedLabels.includes(label) ? getContrastColor(label.color) : label.color"
              [style.border-color]="label.color"
              (click)="toggleLabel(label)"
            >
              {{ label.name }}
            </button>
          </div>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions class="create-card-actions">
      <button mat-button (click)="close()">Cancel</button>
      <button 
        mat-raised-button 
        color="primary" 
        (click)="createCard()"
        [disabled]="cardForm.invalid || creating"
      >
        <mat-spinner diameter="20" *ngIf="creating"></mat-spinner>
        <span *ngIf="!creating">Create Card</span>
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    .create-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px 0;
      border-bottom: 1px solid #e0e0e0;
      margin-bottom: 16px;
    }

    .create-card-content {
      width: 100%;
      min-width: 400px;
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

    .labels-section {
      margin-bottom: 16px;
    }

    .section-label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: #666;
      margin-bottom: 8px;
    }

    .quick-labels {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .quick-labels button {
      font-size: 12px;
      height: 32px;
      border-width: 2px;
      transition: all 0.2s;
    }

    .create-card-actions {
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
    }

    mat-spinner {
      margin-right: 8px;
    }

    @media (max-width: 600px) {
      .create-card-content {
        min-width: 300px;
      }

      .form-row {
        flex-direction: column;
      }

      .half-width {
        width: 100%;
      }
    }
  `]
})
export class CreateCardComponent {
  cardForm: FormGroup;
  creating = false;
  selectedLabels: any[] = [];

  quickLabels = [
    { name: 'Bug', color: '#f44336' },
    { name: 'Feature', color: '#4caf50' },
    { name: 'Task', color: '#2196f3' },
    { name: 'Enhancement', color: '#ff9800' },
    { name: 'Documentation', color: '#9c27b0' },
    { name: 'Testing', color: '#607d8b' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    public dialogRef: MatDialogRef<CreateCardComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { listId: string; boardId: string }
  ) {
    this.cardForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', [Validators.maxLength(2000)]],
      priority: ['medium'],
      dueDate: [null]
    });
  }

  createCard(): void {
    if (this.cardForm.valid && !this.creating) {
      this.creating = true;
      
      const formData = this.cardForm.value;
      const cardData = {
        title: formData.title.trim(),
        description: formData.description?.trim() || '',
        listId: this.data.listId,
        boardId: this.data.boardId,
        priority: formData.priority,
        dueDate: formData.dueDate || undefined,
        labels: this.selectedLabels
      };
      console.log('Sending this card data to server:', cardData);

      this.apiService.createCard(cardData).subscribe({
        next: (card) => {
          this.notificationService.success('Card Created', `${card.title} has been created`);
          this.dialogRef.close(true);
        },
        error: (error) => {
          console.error('Error creating card:', error);
          this.notificationService.error('Creation Failed', error.message || 'Failed to create card');
          this.creating = false;
        }
      });
    }
  }

  toggleLabel(label: any): void {
    const index = this.selectedLabels.findIndex(l => l.name === label.name);
    if (index >= 0) {
      this.selectedLabels.splice(index, 1);
    } else {
      this.selectedLabels.push(label);
    }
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