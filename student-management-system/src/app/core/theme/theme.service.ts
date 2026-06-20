import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private platformId = inject(PLATFORM_ID);
  isDark = signal(true);

  init() {
    if (!isPlatformBrowser(this.platformId)) return;
    const saved = localStorage.getItem('ims_theme');
    const dark = saved ? saved === 'dark' : true;
    this.isDark.set(dark);
    this.apply(dark);
  }

  toggle() {
    if (!isPlatformBrowser(this.platformId)) return;
    const next = !this.isDark();
    this.isDark.set(next);
    this.apply(next);
    localStorage.setItem('ims_theme', next ? 'dark' : 'light');
  }

  private apply(dark: boolean) {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
}
