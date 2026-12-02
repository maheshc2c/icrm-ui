import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Pageheader } from '../../../shared/pageheader/pageheader';
import { Breadcrumb } from '../../../models/breadcrumb';

@Component({
  selector: 'app-regional-branch-head',
  standalone: true,
  imports: [CommonModule, Pageheader, RouterLink],
  templateUrl: './regional-branch-head.html',
  styleUrl: './regional-branch-head.css',
})
export class RegionalBranchHead implements OnInit {
  headerTitle = 'Regional Branch Head Dashboard';
  headerBreadcrumbs: Breadcrumb[] = [
    { label: 'Home', route: '/regional-branch-head-dashboard' },
    { label: 'Dashboard' }
  ];

  ngOnInit(): void {}
}
