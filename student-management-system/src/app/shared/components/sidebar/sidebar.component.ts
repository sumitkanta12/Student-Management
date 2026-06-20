import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  styles: [`
    .sidebar {
      width: 210px;
      min-width: 210px;
      background: #08090f;
      border-right: 1px solid rgba(255,255,255,.05);
      display: flex;
      flex-direction: column;
      overflow-y: auto;
      flex-shrink: 0;
    }
    .sec-label {
      padding: 20px 16px 5px;
      font-size: 9.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .12em;
      color: #2d3748;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 9px;
      padding: 9px 12px;
      margin: 1px 8px;
      border-radius: 7px;
      font-size: 13px;
      font-weight: 500;
      color: #475569;
      text-decoration: none;
      transition: background .13s, color .13s;
      cursor: pointer;
      position: relative;
    }
    .nav-item i { font-size: 15px; width: 18px; text-align: center; flex-shrink: 0; }
    .nav-item:hover { background: rgba(255,255,255,.04); color: #94a3b8; }
    .nav-item.lit {
      background: rgba(99,102,241,.12);
      color: #a5b4fc;
      border: 1px solid rgba(99,102,241,.15);
    }
    .nav-item.lit i { color: #818cf8; }
    .nav-item.lit::before {
      content: '';
      position: absolute; left: 0; top: 20%; bottom: 20%;
      width: 2px; border-radius: 99px;
      background: #6366f1;
      box-shadow: 0 0 8px rgba(99,102,241,.7);
    }
    .sidebar-footer {
      margin-top: auto;
      padding: 16px 14px;
      border-top: 1px solid rgba(255,255,255,.04);
    }
    .footer-card {
      background: rgba(99,102,241,.07);
      border: 1px solid rgba(99,102,241,.12);
      border-radius: 8px;
      padding: 12px;
    }
    .footer-title { font-size: 11.5px; font-weight: 700; color: #94a3b8; margin-bottom: 2px; }
    .footer-sub { font-size: 10.5px; color: #334155; }
  `],
  template: `
    <nav class="sidebar">
      <div class="sec-label">Menu</div>

      <a class="nav-item" routerLink="/students" routerLinkActive="lit" [routerLinkActiveOptions]="{exact:false}">
        <i class="bi bi-people-fill"></i>Students
      </a>

      <div class="sec-label">Finance</div>

      <a class="nav-item" routerLink="/fees" routerLinkActive="lit" [routerLinkActiveOptions]="{exact:true}">
        <i class="bi bi-speedometer2"></i>Dashboard
      </a>
      <a class="nav-item" routerLink="/fees/collect" routerLinkActive="lit">
        <i class="bi bi-receipt"></i>Collect Fee
      </a>
      <a class="nav-item" routerLink="/fees/history" routerLinkActive="lit">
        <i class="bi bi-clock-history"></i>Fee History
      </a>

      <div class="sec-label">Management</div>

      <a class="nav-item" routerLink="/batches" routerLinkActive="lit">
        <i class="bi bi-grid-3x3-gap-fill"></i>Batches
      </a>

      <div class="sidebar-footer">
        <div class="footer-card">
          <div class="footer-title">CoachingIMS</div>
          <div class="footer-sub">Admin Dashboard · v1.0</div>
        </div>
      </div>
    </nav>
  `
})
export class SidebarComponent {}
