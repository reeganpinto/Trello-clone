import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { LoadingService } from '../../core/services/loading.service';
import { User } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTabsModule
  ],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <h1>Profile Settings</h1>
        <p>Manage your account information and preferences</p>
      </div>

      <mat-card class="profile-card">
        <mat-tab-group>
          <!-- Profile Information Tab -->
          <mat-tab label="Profile Information">
            <div class="tab-content">
              <form [formGroup]="profileForm" (ngSubmit)="updateProfile()">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Full Name</mat-label>
                    <input
                      matInput
                      formControlName="name"
                      placeholder="Enter your full name"
                    >
                    <mat-icon matSuffix>person</mat-icon>
                    <mat-error *ngIf="profileForm.get('name')?.hasError('required')">
                      Name is required
                    </mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Email</mat-label>
                    <input
                      matInput
                      type="email"
                      formControlName="email"
                      placeholder="Enter your email"
                    >
                    <mat-icon matSuffix>email</mat-icon>
                    <mat-error *ngIf="profileForm.get('email')?.hasError('required')">
                      Email is required
                    </mat-error>
                    <mat-error *ngIf="profileForm.get('email')?.hasError('email')">
                      Enter a valid email
                    </mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Avatar URL (optional)</mat-label>
                    <input
                      matInput
                      type="url"
                      formControlName="avatarUrl"
                      placeholder="Enter avatar image URL"
                    >
                    <mat-icon matSuffix>image</mat-icon>
                  </mat-form-field>
                </div>

                <div class="form-actions">
                  <button
                    mat-raised-button
                    color="primary"
                    type="submit"
                    [disabled]="profileForm.invalid || (loading$ | async)"
                  >
                    <mat-spinner diameter="20" *ngIf="loading$ | async"></mat-spinner>
                    <span *ngIf="!(loading$ | async)">Update Profile</span>
                  </button>
                </div>
              </form>
            </div>
          </mat-tab>

          <!-- Change Password Tab -->
          <mat-tab label="Change Password">
            <div class="tab-content">
              <form [formGroup]="passwordForm" (ngSubmit)="changePassword()">
                <div class="form-row">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Current Password</mat-label>
                    <input
                      matInput
                      [type]="hideCurrentPassword ? 'password' : 'text'"
                      formControlName="currentPassword"
                      placeholder="Enter current password"
                    >
                    <button
                      mat-icon-button
                      matSuffix
                      type="button"
                      (click)="hideCurrentPassword = !hideCurrentPassword"
                    >
                      <mat-icon>{{hideCurrentPassword ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
                      Current password is required
                    </mat-error>
                  </mat-form-field>
                </div>

                <div class="form-row">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>New Password</mat-label>
                    <input
                      matInput
                      [type]="hideNewPassword ? 'password' : 'text'"
                      formControlName="newPassword"
                      placeholder="Enter new password"
                    >
                    <button
                      mat-icon-button
                      matSuffix
                      type="button"
                      (click)="hideNewPassword = !hideNewPassword"
                    >
                      <mat-icon>{{hideNewPassword ? 'visibility_off' : 'visibility'}}</mat-icon>
                    </button>
                    <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('required')">
                      New password is required
                    </mat-error>
                    <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">
                      Password must be at least 6 characters
                    </mat-error>
                  </mat-form-field>
                </div>

                <div class="form-actions">
                  <button
                    mat-raised-button
                    color="primary"
                    type="submit"
                    [disabled]="passwordForm.invalid || (loading$ | async)"
                  >
                    <mat-spinner diameter="20" *ngIf="loading$ | async"></mat-spinner>
                    <span *ngIf="!(loading$ | async)">Change Password</span>
                  </button>
                </div>
              </form>
            </div>
          </mat-tab>

          <!-- Account Information Tab -->
          <mat-tab label="Account Info">
            <div class="tab-content">
              <div class="account-info" *ngIf="currentUser$ | async as user">
                <div class="info-row">
                  <label>User ID:</label>
                  <span>{{ user._id }}</span>
                </div>
                <div class="info-row">
                  <label>Role:</label>
                  <span class="role-badge" [class]="user.role">{{ user.role }}</span>
                </div>
                <div class="info-row">
                  <label>Member since:</label>
                  <span>{{ user.createdAt | date:'long' }}</span>
                </div>
                <div class="info-row">
                  <label>Last login:</label>
                  <span>{{ user.lastLogin | date:'medium' }}</span>
                </div>
                <div class="info-row">
                  <label>Email verified:</label>
                  <span [class]="user.emailVerified ? 'verified' : 'unverified'">
                    {{ user.emailVerified ? 'Yes' : 'No' }}
                  </span>
                </div>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    </div>
  `,
  styles: [`
    .profile-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px;
    }

    .profile-header {
      margin-bottom: 24px;
    }

    .profile-header h1 {
      font-size: 28px;
      font-weight: 500;
      margin: 0 0 8px 0;
      color: #333;
    }

    .profile-header p {
      font-size: 16px;
      color: #666;
      margin: 0;
    }

    .profile-card {
      padding: 0;
    }

    .tab-content {
      padding: 24px;
    }

    .form-row {
      margin-bottom: 16px;
    }

    .full-width {
      width: 100%;
    }

    .form-actions {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
    }

    .form-actions button {
      min-width: 150px;
      height: 44px;
    }

    .account-info {
      max-width: 500px;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }

    .info-row:last-child {
      border-bottom: none;
    }

    .info-row label {
      font-weight: 500;
      color: #666;
    }

    .info-row span {
      color: #333;
    }

    .role-badge {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
    }

    .role-badge.user {
      background-color: #e3f2fd;
      color: #1976d2;
    }

    .role-badge.admin {
      background-color: #fce4ec;
      color: #c2185b;
    }

    .verified {
      color: #4caf50;
      font-weight: 500;
    }

    .unverified {
      color: #f44336;
      font-weight: 500;
    }

    mat-spinner {
      margin-right: 8px;
    }

    @media (max-width: 768px) {
      .profile-container {
        padding: 16px;
      }

      .info-row {
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
      }
    }
  `]
})
export class ProfileComponent implements OnInit {
  currentUser$ = this.authService.currentUser$;
  loading$ = this.loadingService.loading$;
  
  profileForm: FormGroup;
  passwordForm: FormGroup;
  
  hideCurrentPassword = true;
  hideNewPassword = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private loadingService: LoadingService
  ) {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      avatarUrl: ['']
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Load current user data into form
    this.currentUser$.subscribe(user => {
      if (user) {
        this.profileForm.patchValue({
          name: user.name,
          email: user.email,
          avatarUrl: user.avatarUrl || ''
        });
      }
    });
  }

  updateProfile(): void {
    if (this.profileForm.valid) {
      const formData = this.profileForm.value;
      
      this.authService.updateProfile(formData).subscribe({
        next: (user) => {
          this.notificationService.success(
            'Profile Updated',
            'Your profile has been updated successfully'
          );
        },
        error: (error) => {
          this.notificationService.error(
            'Update Failed',
            error.message || 'Failed to update profile'
          );
        }
      });
    }
  }

  changePassword(): void {
    if (this.passwordForm.valid) {
      const { currentPassword, newPassword } = this.passwordForm.value;
      
      this.authService.changePassword({ currentPassword, newPassword }).subscribe({
        next: () => {
          this.notificationService.success(
            'Password Changed',
            'Your password has been changed successfully'
          );
          this.passwordForm.reset();
        },
        error: (error) => {
          this.notificationService.error(
            'Password Change Failed',
            error.message || 'Failed to change password'
          );
        }
      });
    }
  }
}