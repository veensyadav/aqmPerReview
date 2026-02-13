import { Component, Input } from '@angular/core';

/**
 * Loading Spinner Component
 * Shows loading indicator when data is being fetched
 */
@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-container" *ngIf="isLoading">
      <div class="spinner"></div>
      <p class="spinner-text">{{ message }}</p>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 40px;
      text-align: center;
    }

    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #007bff;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin-bottom: 10px;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .spinner-text {
      color: #666;
      font-size: 14px;
      margin: 0;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() isLoading = true;
  @Input() message = 'Loading...';
}
