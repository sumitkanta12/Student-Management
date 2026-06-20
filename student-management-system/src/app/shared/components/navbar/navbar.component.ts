import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ThemeService } from '../../../core/theme/theme.service';
import { SearchComponent } from '../search/search.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, SearchComponent],
  styles: [`
    .topbar {
      height: 52px; background: var(--bg-surface);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; padding: 0 20px; gap: 10px;
      flex-shrink: 0; position: sticky; top: 0; z-index: 100;
      transition: background .25s, border-color .25s;
    }
    .brand { display:flex;align-items:center;gap:9px;text-decoration:none;font-size:15px;font-weight:800;letter-spacing:-.4px; }
    .brand-icon { width:28px;height:28px;border-radius:7px;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:13px;color:#fff;box-shadow:0 0 12px rgba(99,102,241,.4); }
    .brand-text { color:var(--text); }
    .brand-ver { font-size:10px;font-weight:600;color:var(--accent);background:var(--accent-dim);padding:2px 7px;border-radius:99px;border:1px solid rgba(99,102,241,.2); }
    .search-trigger {
      display:flex;align-items:center;gap:8px;padding:6px 14px;
      background:var(--bg-elevated);border:1px solid var(--border-md);
      border-radius:7px;cursor:pointer;color:var(--text-muted);font-size:12.5px;
      transition:all .15s;min-width:170px;font-family:inherit;
    }
    .search-trigger:hover { border-color:var(--accent);color:var(--text);box-shadow:0 0 0 2px var(--accent-dim); }
    .search-trigger-kbd { margin-left:auto;padding:1px 6px;background:var(--bg-card);border:1px solid var(--border);border-radius:4px;font-size:10px;color:var(--text-muted); }
    .spacer { flex:1; }
    .status-dot { display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--text-muted);font-weight:500; }
    .dot { width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 6px rgba(16,185,129,.7);animation:pulse 2s ease infinite; }
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:.45}}
    .divider { width:1px;height:20px;background:var(--border-md); }
    .icon-btn { display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:7px;border:1px solid var(--border-md);background:transparent;color:var(--text-muted);cursor:pointer;transition:all .15s;font-size:15px;font-family:inherit; }
    .icon-btn:hover { background:var(--bg-elevated);color:var(--text); }
    .avatar { width:30px;height:30px;border-radius:8px;background:linear-gradient(135deg,#4f46e5,#7c3aed);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#fff;box-shadow:0 0 8px rgba(79,70,229,.3); }
    .logout { display:flex;align-items:center;gap:6px;padding:6px 12px;border-radius:6px;border:1px solid var(--border-md);background:transparent;font-size:12px;font-weight:600;color:var(--text-muted);cursor:pointer;transition:all .15s;font-family:inherit; }
    .logout:hover { background:var(--red-dim);color:#f87171;border-color:rgba(239,68,68,.2); }
  `],
  template: `
    <header class="topbar">
      <a class="brand" routerLink="/">
        <div class="brand-icon"><i class="bi bi-mortarboard-fill"></i></div>
        <span class="brand-text">CoachingIMS</span>
        <span class="brand-ver">v1.0</span>
      </a>

      <button class="search-trigger" (click)="search.show()">
        <i class="bi bi-search"></i>
        Search...
        <span class="search-trigger-kbd">Ctrl K</span>
      </button>

      <div class="spacer"></div>

      <div class="status-dot"><span class="dot"></span>Live</div>
      <div class="divider"></div>

      <button class="icon-btn" (click)="theme.toggle()" [title]="theme.isDark() ? 'Switch to Light' : 'Switch to Dark'">
        <i [class]="theme.isDark() ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill'"></i>
      </button>

      <div class="avatar">A</div>
      <button class="logout" (click)="logout()">
        <i class="bi bi-box-arrow-right"></i>Logout
      </button>
    </header>

    <app-search #search></app-search>
  `
})
export class NavbarComponent {
  private auth = inject(AuthService);
  theme = inject(ThemeService);
  logout() { this.auth.logout(); }
}
