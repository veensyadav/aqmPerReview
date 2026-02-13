import { Component, Input } from '@angular/core';

/**
 * Error Alert Component
 * Displays error messages to user
 */
@Component({
  selector: 'app-error-alert',
  template: `
    <div class="alert alert-danger" *ngIf="message" role="alert">
      <strong>Error:</strong> {{ message }}
    </div>
  `,
  styles: [`
    .alert {
      padding: 12px 15px;
      margin-bottom: 15px;
      border: 1px solid;
      border-radius: 4px;
    }

    .alert-danger {
      color: #721c24;
      background-color: #f8d7da;
      border-color: #f5c6cb;
    }

    strong {
      font-weight: 600;
    }
  `]
})
export class ErrorAlertComponent {
  @Input() message: string | null = null;
}
