import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-board-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCheckboxModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="create-board-container">
      <div class="header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Create New Board</h1>
      </div>

      <mat-card class="create-board-card">
        <mat-card-content>
          <form [formGroup]="boardForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Board Name</mat-label>
              <input
                matInput
                formControlName="name"
                placeholder="Enter board name"
                maxlength="100"
              >
              <mat-icon matSuffix>view_kanban</mat-icon>
              <mat-hint align="end">{{ boardForm.get('name')?.value?.length || 0 }}/100</mat-hint>
              <mat-error *ngIf="boardForm.get('name')?.hasError('required')">
                Board name is required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description (optional)</mat-label>
              <textarea
                matInput
                formControlName="description"
                placeholder="Describe what this board is for"
                rows="3"
                maxlength="500"
              ></textarea>
              <mat-icon matSuffix>description</mat-icon>
              <mat-hint align="end">{{ boardForm.get('description')?.value?.length || 0 }}/500</mat-hint>
            </mat-form-field>

            <div class="color-section">
              <label class="color-label">Background Color</label>
              <div class="color-options">
                <button
                  *ngFor="let color of backgroundColors"
                  type="button"
                  class="color-option"
                  [style.background]="color.value"
                  [class.selected]="selectedColor === color.value"
                  (click)="selectColor(color.value)"
                  [title]="color.name"
                >
                  <mat-icon *ngIf="selectedColor === color.value">check</mat-icon>
                </button>
              </div>
            </div>

            <div class="form-row">
              <mat-checkbox formControlName="isPublic">
                Make this board public
              </mat-checkbox>
              <p class="checkbox-help">
                Public boards can be viewed by anyone with the link
              </p>
            </div>

            <div class="form-actions">
              <button
                mat-button
                type="button"
                (click)="goBack()"
              >
                Cancel
              </button>
              <button
                mat-raised-button
                color="primary"
                type="submit"
                [disabled]="boardForm.invalid || (loading$ | async)"
              >
                <mat-spinner diameter="20" *ngIf="loading$ | async"></mat-spinner>
                <span *ngIf="!(loading$ | async)">Create Board</span>
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Preview -->
      <mat-card class="preview-card">
        <mat-card-header>
          <mat-card-title>Preview</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div 
            class="board-preview"
            [style.background]="selectedColor"
          >
            <div class="preview-content">
              <h3 class="preview-title">
                {{ boardForm.get('name')?.value || 'Board Name' }}
              </h3>
              <p class="preview-description" *ngIf="boardForm.get('description')?.value">
                {{ boardForm.get('description')?.value }}
              </p>
              <div class="preview-meta">
                <span class="preview-visibility">
                  {{ boardForm.get('isPublic')?.value ? 'Public' : 'Private' }}
                </span>
              </div>
            </div>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .create-board-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px;
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: 24px;
    }

    .header {
      grid-column: 1 / -1;
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 8px;
    }

    .header h1 {
      font-size: 24px;
      font-weight: 500;
      margin: 0;
      color: #333;
    }

    .create-board-card {
      height: fit-content;
    }

    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }

    .color-section {
      margin-bottom: 24px;
    }

    .color-label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: #666;
      margin-bottom: 12px;
    }

    .color-options {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
    }

    .color-option {
      width: 48px;
      height: 48px;
      border: 2px solid transparent;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .color-option:hover {
      transform: scale(1.05);
      border-color: rgba(0, 0, 0, 0.2);
    }

    .color-option.selected {
      border-color: #1976d2;
      transform: scale(1.1);
    }

    .form-row {
      margin-bottom: 16px;
    }

    .checkbox-help {
      font-size: 12px;
      color: #666;
      margin: 4px 0 0 32px;
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      margin-top: 24px;
    }

    .form-actions button {
      min-width: 120px;
    }

    .preview-card {
      height: fit-content;
      position: sticky;
      top: 24px;
    }

    .board-preview {
      border-radius: 8px;
      color: white;
      min-height: 120px;
      padding: 16px;
    }

    .preview-content {
      height: 100%;
    }

    .preview-title {
      font-size: 18px;
      font-weight: 500;
      margin: 0 0 8px 0;
    }

    .preview-description {
      font-size: 14px;
      margin: 0 0 16px 0;
      opacity: 0.9;
    }

    .preview-meta {
      font-size: 12px;
    }

    .preview-visibility {
      background: rgba(255, 255, 255, 0.2);
      padding: 4px 8px;
      border-radius: 4px;
    }

    mat-spinner {
      margin-right: 8px;
    }

    @media (max-width: 768px) {
      .create-board-container {
        grid-template-columns: 1fr;
        padding: 16px;
      }

      .color-options {
        grid-template-columns: repeat(4, 1fr);
      }

      .form-actions {
        flex-direction: column;
        gap: 12px;
      }
    }
  `]
})
export class BoardCreateComponent {
  boardForm: FormGroup;
  loading$ = this.loadingService.loading$;
  selectedColor = '#0079bf';

  backgroundColors = [
    { name: 'Blue', value: '#0079bf' },
    { name: 'Orange', value: '#d29034' },
    { name: 'Green', value: '#519839' },
    { name: 'Red', value: '#b04632' },
    { name: 'Purple', value: '#89609e' },
    { name: 'Pink', value: '#cd5a91' },
    { name: 'Lime', value: '#4bbf6b' },
    { name: 'Sky', value: '#00aecc' },
    { name: 'Grey', value: '#838c91' },
    { name: 'Teal', value: '#026aa7' },
    { name: 'Maroon', value: '#8b2635' },
    { name: 'Navy', value: '#0c2b4c' }
  ];

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private notificationService: NotificationService,
    private loadingService: LoadingService,
    private router: Router
  ) {
    this.boardForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      isPublic: [false],
      backgroundColor: [this.selectedColor]
    });
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.boardForm.patchValue({ backgroundColor: color });
  }

  onSubmit(): void {
    if (this.boardForm.valid) {
      const formData = this.boardForm.value;
      
      this.apiService.createBoard(formData).subscribe({
        next: (board) => {
          this.notificationService.success(
            'Board Created!',
            `${board.name} has been created successfully`
          );
          this.router.navigate(['/boards', board._id]);
        },
        error: (error) => {
          this.notificationService.error(
            'Creation Failed',
            error.message || 'Failed to create board'
          );
        }
      });
    }
  }

  goBack(): void {
    this.router.navigate(['/boards']);
  }
}