import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  styles: [`
    .page {
      min-height: 100vh;
      background: #060910;
      display: flex;
      font-family: 'Inter', system-ui, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    /* LEFT PANEL */
    .left {
      width: 480px;
      min-width: 480px;
      background: linear-gradient(160deg, #0d0f1f 0%, #060910 50%, #0d0a1e 100%);
      border-right: 1px solid rgba(255,255,255,.05);
      display: flex;
      flex-direction: column;
      padding: 48px;
      position: relative;
      overflow: hidden;
    }
    @media(max-width:800px) { .left { display: none; } }
    .left-glow {
      position: absolute;
      top: -80px; left: -80px;
      width: 350px; height: 350px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(99,102,241,.18) 0%, transparent 70%);
      pointer-events: none;
    }
    .left-glow2 {
      position: absolute;
      bottom: -60px; right: -60px;
      width: 280px; height: 280px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(139,92,246,.12) 0%, transparent 70%);
      pointer-events: none;
    }
    .logo-wrap {
      display: flex; align-items: center; gap: 12px; margin-bottom: 56px;
    }
    .logo-icon {
      width: 42px; height: 42px; border-radius: 11px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px; color: #fff;
      box-shadow: 0 0 24px rgba(99,102,241,.45);
    }
    .logo-name { font-size: 17px; font-weight: 800; color: #f1f5f9; letter-spacing: -.5px; }
    .hero-title { font-size: 32px; font-weight: 800; color: #f1f5f9; line-height: 1.2; letter-spacing: -.8px; margin-bottom: 14px; }
    .hero-title span { color: #818cf8; }
    .hero-sub { font-size: 14px; color: #475569; line-height: 1.7; margin-bottom: 44px; }
    .feature-list { display: flex; flex-direction: column; gap: 14px; }
    .feature-item {
      display: flex; align-items: center; gap: 12px;
      font-size: 13px; color: #64748b;
    }
    .feature-dot {
      width: 28px; height: 28px; border-radius: 7px; flex-shrink: 0;
      background: rgba(99,102,241,.1);
      border: 1px solid rgba(99,102,241,.18);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px; color: #818cf8;
    }
    .bottom-badge {
      margin-top: auto;
      padding: 12px 16px;
      border-radius: 8px;
      background: rgba(99,102,241,.07);
      border: 1px solid rgba(99,102,241,.12);
      font-size: 11.5px; color: #3d4966;
    }
    /* RIGHT PANEL */
    .right {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
      background: #060910;
    }
    .form-box { width: 100%; max-width: 380px; }
    .form-head { margin-bottom: 28px; }
    .form-title { font-size: 22px; font-weight: 800; color: #f1f5f9; letter-spacing: -.5px; margin-bottom: 5px; }
    .form-sub { font-size: 13px; color: #475569; }
    /* Fields */
    .field { margin-bottom: 16px; }
    .field-label { display: block; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 6px; }
    .field-wrap { position: relative; }
    .field-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #334155; font-size: 15px; }
    .field-input {
      width: 100%; padding: 10px 12px 10px 37px;
      background: #0d1117;
      border: 1px solid rgba(255,255,255,.09);
      border-radius: 7px;
      font-size: 13.5px; font-family: inherit; color: #f1f5f9;
      outline: none;
      transition: border-color .15s, box-shadow .15s;
    }
    .field-input::placeholder { color: #2d3748; }
    .field-input:focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99,102,241,.18);
    }
    /* Submit */
    .submit {
      width: 100%; padding: 11px;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      border: none; border-radius: 7px;
      color: #fff; font-size: 14px; font-weight: 700;
      cursor: pointer; font-family: inherit;
      display: flex; align-items: center; justify-content: center; gap: 8px;
      transition: all .18s;
      box-shadow: 0 0 0 rgba(99,102,241,.0);
      margin-top: 6px;
    }
    .submit:hover:not(:disabled) {
      background: linear-gradient(135deg, #4f46e5, #7c3aed);
      box-shadow: 0 0 24px rgba(99,102,241,.45);
      transform: translateY(-1px);
    }
    .submit:disabled { opacity: .6; cursor: not-allowed; }
    /* Error */
    .err {
      padding: 11px 14px; border-radius: 7px;
      background: rgba(239,68,68,.1); color: #f87171;
      border: 1px solid rgba(239,68,68,.2);
      font-size: 13px; display: flex; align-items: center; gap: 8px;
      margin-bottom: 18px;
    }
    /* Hint */
    .hint {
      margin-top: 16px; padding: 11px 14px; border-radius: 7px;
      background: rgba(255,255,255,.03);
      border: 1px solid rgba(255,255,255,.06);
      font-size: 12px; color: #334155; text-align: center;
    }
    /* Divider */
    .or-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0; }
    .or-line { flex: 1; height: 1px; background: rgba(255,255,255,.06); }
    .or-text { font-size: 11px; color: #334155; }
    /* Spin */
    .spin { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff; border-radius: 50%; animation: spin .65s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
  template: `
    <div class="page">
      <!-- LEFT BRAND PANEL -->
      <div class="left">
        <div class="left-glow"></div>
        <div class="left-glow2"></div>

        <div class="logo-wrap">
          <div class="logo-icon"><i class="bi bi-mortarboard-fill"></i></div>
          <span class="logo-name">CoachingIMS</span>
        </div>

        <div class="hero-title">Manage your<br><span>institute smarter</span></div>
        <div class="hero-sub">A complete management platform for coaching institutes — students, fees, batches all in one place.</div>

        <div class="feature-list">
          <div class="feature-item">
            <div class="feature-dot"><i class="bi bi-people-fill"></i></div>
            Student enrollment with auto fee generation
          </div>
          <div class="feature-item">
            <div class="feature-dot"><i class="bi bi-cash-coin"></i></div>
            Fee tracking — Pending, Paid, Overdue
          </div>
          <div class="feature-item">
            <div class="feature-dot"><i class="bi bi-grid-3x3-gap-fill"></i></div>
            Batch & schedule management
          </div>
          <div class="feature-item">
            <div class="feature-dot"><i class="bi bi-shield-fill-check"></i></div>
            Secure JWT-based admin access
          </div>
        </div>

        <div class="bottom-badge">
          <i class="bi bi-info-circle me-1"></i>
          Built with ASP.NET Core 8 + Angular 21
        </div>
      </div>

      <!-- RIGHT FORM PANEL -->
      <div class="right">
        <div class="form-box">
          <div class="form-head">
            <div class="form-title">Sign in</div>
            <div class="form-sub">Enter your admin credentials to continue</div>
          </div>

          @if (error()) {
            <div class="err"><i class="bi bi-exclamation-circle-fill"></i>{{ error() }}</div>
          }

          <form [formGroup]="form" (ngSubmit)="login()">
            <div class="field">
              <label class="field-label">Email Address</label>
              <div class="field-wrap">
                <i class="field-icon bi bi-envelope"></i>
                <input formControlName="email" type="email" class="field-input"
                  placeholder="admin@coaching.com" autocomplete="email">
              </div>
            </div>

            <div class="field">
              <label class="field-label">Password</label>
              <div class="field-wrap">
                <i class="field-icon bi bi-lock"></i>
                <input formControlName="password" type="password" class="field-input"
                  placeholder="••••••••" autocomplete="current-password">
              </div>
            </div>

            <button type="submit" class="submit" [disabled]="loading()">
              @if (loading()) {
                <span class="spin"></span>Authenticating...
              } @else {
                <i class="bi bi-arrow-right-circle-fill"></i>Sign In
              }
            </button>
          </form>

          <div class="hint">
            <i class="bi bi-key-fill me-1" style="color:#6366f1"></i>
            admin&#64;coaching.com &nbsp;&nbsp;/&nbsp;&nbsp; Admin&#64;123
          </div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = this.fb.group({
    email: ['admin@coaching.com', [Validators.required, Validators.email]],
    password: ['Admin@123', Validators.required]
  });

  login() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.value;
    this.auth.login({ email: email!, password: password! }).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        if (err.status === 0) this.error.set('Backend server se connect nahi ho pa raha (port 5297).');
        else if (err.status === 401) this.error.set('Email ya password galat hai.');
        else this.error.set(`Error ${err.status}: ${err.message}`);
        this.loading.set(false);
      }
    });
  }
}
