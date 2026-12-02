import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pageheader } from '../../../shared/pageheader/pageheader';
import { Breadcrumb } from '../../../models/breadcrumb';

@Component({
  selector: 'app-national-sales-manager-dashboard',
  standalone: true,
  imports: [CommonModule, Pageheader, RouterLink],
  templateUrl: './national-sales-manager-dashboard.html',
  styleUrl: './national-sales-manager-dashboard.css',
})
export class NationalSalesManagerDashboard implements OnInit {
  headerTitle = 'National Sales Manager Dashboard';
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/national-sales-manager-dashboard' },
    { label: 'Dashboard' }
  ];

  ngOnInit(): void {}
}
