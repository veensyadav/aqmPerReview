import { Injectable } from '@angular/core';

/**
 * Alert Service
 * Handles user notifications and alerts
 */
@Injectable({
  providedIn: 'root'
})
export class AlertService {
  /**
   * Show success message
   */
  success(message: string): void {
    alert(`✓ ${message}`);
  }

  /**
   * Show error message
   */
  error(message: string): void {
    alert(`✗ Error: ${message}`);
  }

  /**
   * Show info message
   */
  info(message: string): void {
    alert(`ℹ ${message}`);
  }

  /**
   * Show warning message
   */
  warning(message: string): void {
    alert(`⚠ ${message}`);
  }

  /**
   * Show confirmation dialog
   */
  confirm(message: string): boolean {
    return confirm(message);
  }
}
