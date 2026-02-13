import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  appTitle = 'Performance Review System';
  appVersion = '1.0.0';
  features = [
    {
      title: 'Manage Employees',
      description: 'Create, update, and delete employee records',
      icon: '👥',
      role: 'admin'
    },
    {
      title: 'Manage Reviews',
      description: 'Create performance reviews and assign reviewers',
      icon: '📋',
      role: 'admin'
    },
    {
      title: 'Submit Feedback',
      description: 'Provide feedback on assigned performance reviews',
      icon: '💬',
      role: 'employee'
    }
  ];

  constructor(private router: Router) { }

  navigateTo(role: 'admin' | 'employee'): void {
    if (role === 'admin') {
      this.router.navigate(['/admin']);
    } else {
      this.router.navigate(['/employee']);
    }
  }

  getFeaturesByRole(role: 'admin' | 'employee'): any[] {
    return this.features.filter(f => f.role === role);
  }
}
