import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  activeTab: 'employees' | 'reviews' = 'employees';
  menuOpen = false;

  navigationItems = [
    { label: 'Employees', route: 'employees', icon: '👥' },
    { label: 'Reviews', route: 'reviews', icon: '📋' }
  ];

  constructor(private router: Router) { }

  ngOnInit(): void {
    // Subscribe to route changes to update active tab
  }

  navigateTo(route: string): void {
    this.router.navigate(['/admin', route]);
    this.activeTab = route as 'employees' | 'reviews';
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
