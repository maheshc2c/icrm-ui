import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Pageheader } from '../../../shared/pageheader/pageheader';
import { Breadcrumb } from '../../../models/breadcrumb';
import { ToastComponent } from '../../../shared/toast/toast.component';

@Component({
  selector: 'app-adminmarketing-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    Pageheader,
    ToastComponent
  ],
  templateUrl: './adminmarketing-dashboard.html',
  styleUrl: './adminmarketing-dashboard.css',
})
export class AdminmarketingDashboard {
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/adminmarketingdashboard' },
    { label: 'Dashboard' }
  ];
}
