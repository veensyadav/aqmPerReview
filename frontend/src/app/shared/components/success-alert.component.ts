import { Component, Input } from '@angular/core';

/**
 * Success Alert Component
 * Displays success messages to user
 */
@Component({
  selector: 'app-success-alert',
  template: `
    <div class="alert alert-success" *ngIf="message" role="alert">
      <strong>Success:</strong> {{ message }}
    </div>
  `,
  styles: [`
    .alert {
      padding: 12px 15px;
      margin-bottom: 15px;
      border: 1px solid;
      border-radius: 4px;
    }

    .alert-success {
      color: #155724;
      background-color: #d4edda;
      border-color: #c3e6cb;
    }

    strong {
      font-weight: 600;
    }
  `]
})
export class SuccessAlertComponent {
  @Input() message: string | null = null;
}
