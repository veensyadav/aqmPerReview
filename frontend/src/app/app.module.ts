import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

// Routing
import { AppRoutingModule } from './app-routing.module';

// Core
import { AppComponent } from './app.component';

// Pages - Home
import { HomeComponent } from './pages/home/home.component';

// Pages - Admin
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { ManageEmployeesComponent } from './pages/admin/manage-employees/manage-employees.component';
import { ManageReviewsComponent } from './pages/admin/manage-reviews/manage-reviews.component';
import { ReviewDetailComponent } from './pages/admin/review-detail/review-detail.component';

// Pages - Employee
import { EmployeeDashboardComponent } from './pages/employee-dashboard/employee-dashboard.component';
import { SubmitFeedbackComponent } from './pages/employee/submit-feedback/submit-feedback.component';

// Shared Components
import { LoadingSpinnerComponent } from './shared/components/loading-spinner.component';
import { ErrorAlertComponent } from './shared/components/error-alert.component';
import { SuccessAlertComponent } from './shared/components/success-alert.component';

// Services (provided in core)
import { EmployeeService } from './core/services/employee.service';
import { ReviewService } from './core/services/review.service';
import { FeedbackService } from './core/services/feedback.service';
import { ValidationService } from './core/services/validation.service';
import { AlertService } from './core/services/alert.service';
import { LoggerService } from './core/services/logger.service';

@NgModule({
  declarations: [
    // Core
    AppComponent,
    
    // Home
    HomeComponent,
    
    // Admin
    AdminDashboardComponent,
    ManageEmployeesComponent,
    ManageReviewsComponent,
    ReviewDetailComponent,
    
    // Employee
    EmployeeDashboardComponent,
    SubmitFeedbackComponent,
    
    // Shared
    LoadingSpinnerComponent,
    ErrorAlertComponent,
    SuccessAlertComponent
  ],
  imports: [
    BrowserModule,
    CommonModule,
    HttpClientModule,
    FormsModule,
    AppRoutingModule
  ],
  providers: [
    EmployeeService,
    ReviewService,
    FeedbackService,
    ValidationService,
    AlertService,
    LoggerService
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
