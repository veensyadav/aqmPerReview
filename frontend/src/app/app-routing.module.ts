import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Page Components
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { EmployeeDashboardComponent } from './pages/employee-dashboard/employee-dashboard.component';
import { ManageEmployeesComponent } from './pages/admin/manage-employees/manage-employees.component';
import { ManageReviewsComponent } from './pages/admin/manage-reviews/manage-reviews.component';
import { ReviewDetailComponent } from './pages/admin/review-detail/review-detail.component';
import { SubmitFeedbackComponent } from './pages/employee/submit-feedback/submit-feedback.component';
import { HomeComponent } from './pages/home/home.component';

const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    data: { title: 'Performance Review System' }
  },
  {
    path: 'admin',
    component: AdminDashboardComponent,
    data: { title: 'Admin Dashboard' },
    children: [
      {
        path: 'employees',
        component: ManageEmployeesComponent,
        data: { title: 'Manage Employees' }
      },
      {
        path: 'reviews',
        component: ManageReviewsComponent,
        data: { title: 'Manage Reviews' }
      },
      {
        path: 'review-detail',
        component: ReviewDetailComponent,
        data: { title: 'Review Details' }
      },
      {
        path: '',
        redirectTo: 'employees',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'employee',
    component: EmployeeDashboardComponent,
    data: { title: 'Employee Dashboard' },
    children: [
      {
        path: 'feedback',
        component: SubmitFeedbackComponent,
        data: { title: 'Submit Feedback' }
      },
      {
        path: '',
        redirectTo: 'feedback',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
