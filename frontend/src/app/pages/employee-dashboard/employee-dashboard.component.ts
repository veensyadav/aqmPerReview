import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-dashboard',
  templateUrl: './employee-dashboard.component.html',
  styleUrls: ['./employee-dashboard.component.css']
})
export class EmployeeDashboardComponent {
  activeTab: 'feedback' = 'feedback';
  menuOpen = false;

  navigationItems = [
    { label: 'Submit Feedback', route: 'feedback', icon: '💬' }
  ];

  constructor(private router: Router) { }

  navigateTo(route: string): void {
    this.router.navigate(['/employee', route]);
    this.activeTab = route as 'feedback';
    this.menuOpen = false;
  }

  toggleMenu(): void {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu(): void {
    this.menuOpen = false;
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}
