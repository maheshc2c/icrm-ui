import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pageheader } from '../../../shared/pageheader/pageheader';
import { Breadcrumb } from '../../../models/breadcrumb';
import { GlobalHeadService } from '../../../service/GlobalHeadService';

@Component({
  selector: 'app-globalhead-dashboard',
  standalone: true,
  imports: [CommonModule, Pageheader, RouterLink],
  templateUrl: './globalhead-dashboard.html',
  styleUrls: ['./globalhead-dashboard.css'],
})
export class GlobalheadDashboard implements OnInit {
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/globalhead-dashboard' },
    { label: 'Dashboard', route: '/globalhead-dashboard' }
  ];

  alertCounts = {
    leadsToday: 0,
    opportunityReview: 0,
    demoFeedback: 0,
    visitFeedback: 2
  };

  constructor(private globalHeadService: GlobalHeadService) {}

  ngOnInit(): void {}
}
