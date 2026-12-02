import { CommonModule } from '@angular/common';
import { Component, HostListener } from '@angular/core';
import { BG_PRESETS, THEME_SWATCHES, ThemeService, ThemeSwatch } from '../../service/theme.service';

@Component({
  selector: 'app-theme-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './theme-modal.html',
  styleUrl: './theme-modal.css'
})
export class ThemeModalComponent {
  swatches = THEME_SWATCHES;
  bgPresets = BG_PRESETS;
  activeTab: 'color' | 'image' = 'color';
  isOpen = false;

  constructor(public themeService: ThemeService) {
    this.themeService.modalOpen$.subscribe((open) => {
      this.isOpen = open;
    });
  }

  get state() {
    return this.themeService.currentState;
  }

  selectSwatch(s: ThemeSwatch): void {
    this.themeService.setSwatch(s);
  }

  onCustomColor(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.themeService.setCustomColor(val);
  }

  selectBg(id: string): void {
    this.themeService.setBg(id);
  }

  restore(): void {
    this.themeService.restoreDefault();
  }

  close(): void {
    this.themeService.closeModal();
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) {
      this.close();
    }
  }
}
