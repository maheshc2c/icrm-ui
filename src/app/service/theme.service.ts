import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface ThemeSwatch {
  id: string;
  top: string;
  bl: string;
  br: string;
  accent: string;
  hover: string;
}

export interface BgPreset {
  id: string;
  name: string;
  css: string;
  darkCss?: string;
  thumb: string;
}

export interface ThemeState {
  mode: 'light' | 'dark' | 'system';
  swatch: string;
  accent: string;
  hover: string;
  bg: string;
}

export const THEME_SWATCHES: ThemeSwatch[] = [
  { id: 'sky',     top: '#bae6fd', bl: '#0ea5e9', br: '#e0f2fe', accent: '#0ea5e9', hover: '#0284c7' },
  { id: 'slate',   top: '#e2e8f0', bl: '#0f172a', br: '#f8fafc', accent: '#334155', hover: '#1e293b' },
  { id: 'cobalt',  top: '#bfdbfe', bl: '#3b82f6', br: '#93c5fd', accent: '#3b82f6', hover: '#2563eb' },
  { id: 'indigo',  top: '#c7d2fe', bl: '#64748b', br: '#818cf8', accent: '#6366f1', hover: '#4f46e5' },
  { id: 'sage',    top: '#cbd5e1', bl: '#475569', br: '#94a3b8', accent: '#64748b', hover: '#475569' },
  { id: 'teal',    top: '#99f6e4', bl: '#0f766e', br: '#2dd4bf', accent: '#14b8a6', hover: '#0d9488' },
  { id: 'emerald', top: '#bbf7d0', bl: '#15803d', br: '#4ade80', accent: '#22c55e', hover: '#16a34a' },
  { id: 'mint',    top: '#d1fae5', bl: '#3f6212', br: '#6ee7b7', accent: '#10b981', hover: '#059669' },
  { id: 'amber',   top: '#fde68a', bl: '#b45309', br: '#facc15', accent: '#eab308', hover: '#ca8a04' },
  { id: 'orange',  top: '#fed7aa', bl: '#c2410c', br: '#fb923c', accent: '#f97316', hover: '#ea580c' },
  { id: 'taupe',   top: '#e7d5c3', bl: '#785a40', br: '#c4a484', accent: '#a16207', hover: '#854d0e' },
  { id: 'crimson', top: '#fecdd3', bl: '#be123c', br: '#fb7185', accent: '#f43f5e', hover: '#e11d48' },
  { id: 'mauve',   top: '#e2c6cc', bl: '#884955', br: '#b87a86', accent: '#be185d', hover: '#9d174d' },
  { id: 'magenta', top: '#f5d0fe', bl: '#a21caf', br: '#e879f9', accent: '#d946ef', hover: '#c026d3' },
  { id: 'violet',  top: '#ddd6fe', bl: '#6d28d9', br: '#a78bfa', accent: '#8b5cf6', hover: '#7c3aed' }
];

export const BG_PRESETS: BgPreset[] = [
  { id: 'none', name: 'Default Clean', css: 'none', thumb: 'linear-gradient(135deg, #f4f8fb 0%, #e0f2fe 100%)' },
  {
    id: 'atrium',
    name: 'Modern Atrium',
    css: "linear-gradient(rgba(244,248,251,0.78), rgba(244,248,251,0.78)), url('/assets/images/login-bg-modern.jpg')",
    darkCss: "linear-gradient(rgba(11,17,32,0.82), rgba(11,17,32,0.82)), url('/assets/images/login-bg-modern.jpg')",
    thumb: "url('/assets/images/login-bg-modern.jpg')"
  },
  {
    id: 'classic',
    name: 'Classic Glass',
    css: "linear-gradient(rgba(244,248,251,0.80), rgba(244,248,251,0.80)), url('/assets/images/login-bg.jpg')",
    darkCss: "linear-gradient(rgba(11,17,32,0.84), rgba(11,17,32,0.84)), url('/assets/images/login-bg.jpg')",
    thumb: "url('/assets/images/login-bg.jpg')"
  },
  {
    id: 'hero',
    name: 'Enterprise Tech',
    css: "linear-gradient(rgba(244,248,251,0.80), rgba(244,248,251,0.80)), url('/assets/images/login-hero.jpg')",
    darkCss: "linear-gradient(rgba(11,17,32,0.84), rgba(11,17,32,0.84)), url('/assets/images/login-hero.jpg')",
    thumb: "url('/assets/images/login-hero.jpg')"
  },
  {
    id: 'skymist',
    name: 'Sky Mist',
    css: 'linear-gradient(135deg, #e0f2fe 0%, #f8fafc 50%, #dbeafe 100%)',
    darkCss: 'linear-gradient(135deg, #0f172a 0%, #0c4a6e 100%)',
    thumb: 'linear-gradient(135deg, #38bdf8 0%, #dbeafe 100%)'
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    css: 'linear-gradient(135deg, #cbd5e1 0%, #e0f2fe 100%)',
    darkCss: 'linear-gradient(135deg, #020617 0%, #0f172a 50%, #1e293b 100%)',
    thumb: 'linear-gradient(135deg, #02233c 0%, #0ea5e9 100%)'
  }
];

const STORAGE_KEY = 'siqcrm_theme_v1';
const DEFAULT_STATE: ThemeState = {
  mode: 'light',
  swatch: 'sky',
  accent: '#0ea5e9',
  hover: '#0284c7',
  bg: 'none'
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly isBrowser: boolean;
  private stateSubject = new BehaviorSubject<ThemeState>({ ...DEFAULT_STATE });
  private modalOpenSubject = new BehaviorSubject<boolean>(false);

  state$ = this.stateSubject.asObservable();
  modalOpen$ = this.modalOpenSubject.asObservable();
  isDark = false;

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    if (this.isBrowser) {
      const loaded = this.loadState();
      this.stateSubject.next(loaded);
      this.applyTheme(loaded);

      const sysMedia = window.matchMedia?.('(prefers-color-scheme: dark)');
      sysMedia?.addEventListener?.('change', () => {
        if (this.stateSubject.value.mode === 'system') {
          this.applyTheme(this.stateSubject.value);
        }
      });
    }
  }

  get currentState(): ThemeState {
    return this.stateSubject.value;
  }

  setMode(mode: 'light' | 'dark' | 'system'): void {
    this.updateState({ ...this.stateSubject.value, mode });
  }

  setSwatch(swatch: ThemeSwatch): void {
    this.updateState({
      ...this.stateSubject.value,
      swatch: swatch.id,
      accent: swatch.accent,
      hover: swatch.hover
    });
  }

  setCustomColor(hex: string): void {
    this.updateState({
      ...this.stateSubject.value,
      swatch: 'custom',
      accent: hex,
      hover: this.darkenHex(hex, 24)
    });
  }

  setBg(bgId: string): void {
    this.updateState({ ...this.stateSubject.value, bg: bgId });
  }

  restoreDefault(): void {
    this.updateState({ ...DEFAULT_STATE });
  }

  openModal(): void {
    this.modalOpenSubject.next(true);
  }

  closeModal(): void {
    this.modalOpenSubject.next(false);
  }

  private updateState(next: ThemeState): void {
    this.stateSubject.next(next);
    this.saveState(next);
    this.applyTheme(next);
  }

  private loadState(): ThemeState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE };
      return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_STATE };
    }
  }

  private saveState(st: ThemeState): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch {}
  }

  private resolveDark(mode: 'light' | 'dark' | 'system'): boolean {
    if (mode === 'dark') return true;
    if (mode === 'light') return false;
    return this.isBrowser && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false;
  }

  private applyTheme(st: ThemeState): void {
    if (!this.isBrowser) return;
    const root = document.documentElement;
    const isDark = this.resolveDark(st.mode);
    this.isDark = isDark;

    root.setAttribute('data-crm-theme', isDark ? 'dark' : 'light');
    root.style.setProperty('--accent', st.accent);
    root.style.setProperty('--accent-hover', st.hover || this.darkenHex(st.accent, 22));
    root.style.setProperty('--accent-soft', this.hexToRgba(st.accent, isDark ? 0.20 : 0.14));
    root.style.setProperty('--accent-soft-border', this.hexToRgba(st.accent, isDark ? 0.42 : 0.35));

    if (isDark) {
      root.style.setProperty('--sb-active-text', st.accent);
      root.style.setProperty('--sb-active-border', this.hexToRgba(st.accent, 0.45));
      root.style.setProperty('--sb-active-bg', `linear-gradient(90deg, ${this.hexToRgba(st.accent, 0.24)} 0%, ${this.hexToRgba(st.accent, 0.08)} 100%)`);
      root.style.setProperty('--table-head-bg', this.mixHex(st.accent, '#0f172a', 0.78));
      root.style.setProperty('--table-head-border', this.mixHex(st.accent, '#1e293b', 0.68));
      root.style.setProperty('--table-head-text', '#e2e8f0');
      root.style.setProperty('--table-row-hover', this.mixHex(st.accent, '#0f172a', 0.84));
      root.style.setProperty('--table-foot-bg', this.mixHex(st.accent, '#0f172a', 0.88));
    } else {
      root.style.setProperty('--sb-active-text', st.hover || this.darkenHex(st.accent, 22));
      root.style.setProperty('--sb-active-border', this.hexToRgba(st.accent, 0.35));
      root.style.setProperty('--sb-active-bg', `linear-gradient(90deg, ${this.hexToRgba(st.accent, 0.16)} 0%, ${this.hexToRgba(st.accent, 0.05)} 100%)`);
      root.style.setProperty('--table-head-bg', this.mixHex(st.accent, '#ffffff', 0.88));
      root.style.setProperty('--table-head-border', this.mixHex(st.accent, '#ffffff', 0.74));
      root.style.setProperty('--table-head-text', this.darkenHex(st.accent, 38));
      root.style.setProperty('--table-row-hover', this.mixHex(st.accent, '#ffffff', 0.93));
      root.style.setProperty('--table-foot-bg', this.mixHex(st.accent, '#ffffff', 0.94));
    }

    const bgObj = BG_PRESETS.find((b) => b.id === st.bg) || BG_PRESETS[0];
    if (bgObj.id === 'none') {
      root.removeAttribute('data-crm-bg');
      root.style.removeProperty('--crm-bg-img');
    } else {
      root.setAttribute('data-crm-bg', 'image');
      root.style.setProperty('--crm-bg-img', isDark && bgObj.darkCss ? bgObj.darkCss : bgObj.css);
    }
  }

  private darkenHex(hex: string, amount: number): string {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const num = parseInt(h, 16);
    const r = Math.max(0, Math.min(255, ((num >> 16) & 255) - amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 255) - amount));
    const b = Math.max(0, Math.min(255, (num & 255) - amount));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  private hexToRgba(hex: string, alpha: number): string {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const num = parseInt(h, 16);
    return `rgba(${(num >> 16) & 255},${(num >> 8) & 255},${num & 255},${alpha})`;
  }

  private mixHex(hex1: string, hex2: string, weight2: number): string {
    let h1 = hex1.replace('#', ''), h2 = hex2.replace('#', '');
    if (h1.length === 3) h1 = h1[0] + h1[0] + h1[1] + h1[1] + h1[2] + h1[2];
    if (h2.length === 3) h2 = h2[0] + h2[0] + h2[1] + h2[1] + h2[2] + h2[2];
    const n1 = parseInt(h1, 16), n2 = parseInt(h2, 16), w1 = 1 - weight2;
    const r = Math.round(((n1 >> 16) & 255) * w1 + ((n2 >> 16) & 255) * weight2);
    const g = Math.round(((n1 >> 8) & 255) * w1 + ((n2 >> 8) & 255) * weight2);
    const b = Math.round((n1 & 255) * w1 + (n2 & 255) * weight2);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
}
