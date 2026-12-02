import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Breadcrumb } from '../../../models/breadcrumb';
import { Pageheader } from '../../../shared/pageheader/pageheader';

@Component({
  selector: 'app-sd-dashboard',
  imports: [CommonModule, Pageheader, RouterLink],
  standalone: true,
  templateUrl: './sd-dashboard.html',
  styleUrl: './sd-dashboard.css',
})
export class SdDashboard {
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/sddashboard' },
    { label: 'Dashboard' }
  ];
}
