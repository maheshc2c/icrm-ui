import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../../../models/breadcrumb';
import { Pageheader } from '../../../shared/pageheader/pageheader';

@Component({
  standalone: true,
  selector: 'app-salesmanager-dashboard',
  imports: [CommonModule, Pageheader, RouterLink],
  templateUrl: './salesmanager-dashboard.html',
  styleUrl: './salesmanager-dashboard.css'
})
export class SalesManagerDashboard {
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/sales-manager-dashboard' },
    { label: 'Dashboard' }
  ];
}
