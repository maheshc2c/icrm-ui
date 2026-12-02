import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, HostListener, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [CommonModule, RouterOutlet, Sidebar, Header],
  templateUrl: './layout.html',
  styleUrl: './layout.css'
})
export class Layout implements OnInit {
  mobileMenuOpen = false;
  private readonly isBrowser: boolean;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    try {
      if (!this.isMobile() && localStorage.getItem('sbState') === '1') {
        document.body.classList.add('sb-col');
      }
    } catch {}
  }

  isMobile(): boolean {
    return this.isBrowser && window.innerWidth <= 768;
  }

  onToggleSidebar(): void {
    if (!this.isBrowser) return;
    if (this.isMobile()) {
      this.mobileMenuOpen = document.body.classList.toggle('sb-mob-open');
    } else {
      const col = document.body.classList.toggle('sb-col');
      try {
        localStorage.setItem('sbState', col ? '1' : '0');
      } catch {}
    }
  }

  closeMobileMenu(): void {
    if (!this.isBrowser) return;
    this.mobileMenuOpen = false;
    document.body.classList.remove('sb-mob-open');
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.isMobile()) {
      this.closeMobileMenu();
    }
  }
}
