import { Component } from '@angular/core';
import { Pageheader } from '../../../shared/pageheader/pageheader';
import { Breadcrumb } from '../../../models/breadcrumb';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-superadmin-dashboard',
  imports: [Pageheader, RouterLink],
  templateUrl: './superadmin-dashboard.html',
  styleUrl: './superadmin-dashboard.css'
})
export class SuperadminDashboard {
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/superadmindashboard' },
    { label: 'Overview & Management' }
  ];
}
