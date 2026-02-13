import { Injectable } from '@angular/core';

/**
 * Logger Service
 * Provides structured logging for debugging
 */
@Injectable({
  providedIn: 'root'
})
export class LoggerService {
  private isDevelopment = true;

  /**
   * Log info message
   */
  info(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.log(`[INFO] ${message}`, data || '');
    }
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.warn(`[WARN] ${message}`, data || '');
    }
  }

  /**
   * Log error message
   */
  error(message: string, error?: any): void {
    console.error(`[ERROR] ${message}`, error || '');
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: any): void {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, data || '');
    }
  }

  /**
   * Log API call
   */
  logApiCall(method: string, url: string, data?: any): void {
    if (this.isDevelopment) {
      console.log(`[API] ${method.toUpperCase()} ${url}`, data || '');
    }
  }
}
