import { Component, EventEmitter, HostListener, Inject, OnInit, Output, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { ThemeService } from '../../service/theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class Header implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  role: string | null = null;
  originalRole: string | null = null;
  sub: string | null = null;
  firstName: string | null = null;
  lastName: string | null = null;

  notifOpen = false;
  userMenuOpen = false;
  unreadCount = 4;
  notifAllCaughtUp = false;

  roleOptions = [
    { label: 'Admin', role: 'ADMIN', path: '/admindashboard' },
    { label: 'Admin Marketing', role: 'ADMIN MARKETING', path: '/adminmarketingdashboard' },
    { label: 'Super Admin', role: 'SUPER ADMIN', path: '/superadmindashboard' },
    { label: 'Country Head', role: 'Country Head', path: '/country-head' },
    { label: 'Customer Interaction', role: 'Customer Interaction Center', path: '/Approve-Leads' },
    { label: 'Global Head', role: 'Global Head', path: '/globalhead-dashboard' },
    { label: 'National Sales Manager', role: 'National Sales Manager', path: '/national-sales-manager-dashboard' },
    { label: 'OTR', role: 'OTR', path: '/Cnotedownload' },
    { label: 'Regional Branch Head', role: 'Regional Branch Head', path: '/regional-branch-head-dashboard' },
    { label: 'Regional Sales Manager', role: 'Regional Sales Manager', path: '/regional-sales-manager-dashboard' },
    { label: 'Sales Director', role: 'Sales Director', path: '/sddashboard' },
    { label: 'Sales Manager', role: 'Sales Manager', path: '/sales-manager-dashboard' }
  ];

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    public themeService: ThemeService
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.role = localStorage.getItem('role');
      this.sub = localStorage.getItem('sub');
      this.firstName = localStorage.getItem('firstName');
      this.lastName = localStorage.getItem('lastName');

      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decoded: any = jwtDecode(token);
          this.originalRole = decoded.role;
        } catch (e) {
          console.error('Failed to decode token in header');
        }
      }
    }
  }

  get displayName(): string {
    const fn = (this.firstName || '').trim();
    const ln = (this.lastName || '').trim();
    const full = `${fn} ${ln}`.trim();
    return full || this.sub || 'User';
  }

  get initials(): string {
    const fn = (this.firstName || '').trim();
    const ln = (this.lastName || '').trim();
    if (fn && ln) return `${fn[0]}${ln[0]}`.toUpperCase();
    if (fn) return fn.substring(0, 2).toUpperCase();
    if (this.sub) return this.sub.substring(0, 2).toUpperCase();
    return 'U';
  }

  get isSuperAdmin(): boolean {
    const orig = (this.originalRole || '').toUpperCase();
    return orig === 'SUPER ADMIN' || orig === 'SUPERADMIN';
  }

  get currentMode(): 'light' | 'dark' | 'system' {
    return this.themeService.currentState.mode;
  }

  onToggleSidebarClick(event: Event): void {
    event.stopPropagation();
    this.toggleSidebar.emit();
  }

  onRoleSelectChange(event: Event): void {
    const selectedRole = (event.target as HTMLSelectElement).value;
    const match = this.roleOptions.find((r) => r.role === selectedRole);
    if (match) {
      this.switchRole(match.role, match.path);
    }
  }

  switchRole(newRole: string, path: string): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('role', newRole);
      window.location.href = path;
    }
  }

  openThemeModal(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.userMenuOpen = false;
    this.notifOpen = false;
    this.themeService.openModal();
  }

  toggleNotif(event: Event): void {
    event.stopPropagation();
    this.notifOpen = !this.notifOpen;
    this.userMenuOpen = false;
  }

  markAllRead(event: Event): void {
    event.stopPropagation();
    this.unreadCount = 0;
    this.notifAllCaughtUp = true;
  }

  toggleUserMenu(event: Event): void {
    event.stopPropagation();
    this.userMenuOpen = !this.userMenuOpen;
    this.notifOpen = false;
  }

  setMode(mode: 'light' | 'dark' | 'system', event: Event): void {
    event.stopPropagation();
    this.themeService.setMode(mode);
  }

  logout(event: Event): void {
    event.preventDefault();
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('sub');
      localStorage.removeItem('firstName');
      localStorage.removeItem('lastName');
    }
    this.userMenuOpen = false;
    this.router.navigateByUrl('/login');
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.notifOpen = false;
    this.userMenuOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.notifOpen = false;
    this.userMenuOpen = false;
  }
}
