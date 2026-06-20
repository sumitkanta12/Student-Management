import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FeesService } from '../fees.service';
import { FeeRecord } from '../../../core/models/fee.model';
import { CurrencyInrPipe } from '../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-fee-dashboard',
  standalone: true,
  imports: [RouterLink, CommonModule, CurrencyInrPipe],
  styles: [`
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; margin-bottom: 24px; }
    .quick-row { display: flex; gap: 10px; margin-bottom: 24px; }
    .stat-amount { font-size: 24px; font-weight: 800; letter-spacing: -1px; color: #f1f5f9; margin-bottom: 2px; }
    .stat-count { font-size: 22px; font-weight: 800; letter-spacing: -1px; color: #f1f5f9; }
    .big-icon {
      position: absolute; right: 16px; top: 50%; transform: translateY(-50%);
      font-size: 40px; opacity: .06; color: #fff;
    }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">
        <div class="page-title-icon"><i class="bi bi-speedometer2"></i></div>
        Fee Dashboard
      </div>
    </div>

    @if (loading()) {
      <div class="ims-spinner"><div class="spinner-ring"></div></div>
    } @else {
      <div class="stats-grid">
        <div class="stat-card green" style="position:relative">
          <i class="big-icon bi bi-check-circle-fill"></i>
          <div class="stat-icon green"><i class="bi bi-currency-rupee"></i></div>
          <div class="stat-amount">{{ totalCollected() | currencyInr }}</div>
          <div class="stat-label">Total Collected</div>
        </div>
        <div class="stat-card yellow" style="position:relative">
          <i class="big-icon bi bi-clock-fill"></i>
          <div class="stat-icon yellow"><i class="bi bi-clock-fill"></i></div>
          <div class="stat-count">{{ pendingCount() }}</div>
          <div class="stat-label">Pending Records</div>
          <div class="stat-sub">{{ pendingAmount() | currencyInr }} due</div>
        </div>
        <div class="stat-card red" style="position:relative">
          <i class="big-icon bi bi-exclamation-circle-fill"></i>
          <div class="stat-icon red"><i class="bi bi-exclamation-circle-fill"></i></div>
          <div class="stat-count">{{ overdueCount() }}</div>
          <div class="stat-label">Overdue Records</div>
          <div class="stat-sub">{{ overdueAmount() | currencyInr }} overdue</div>
        </div>
        <div class="stat-card blue" style="position:relative">
          <i class="big-icon bi bi-receipt"></i>
          <div class="stat-icon blue"><i class="bi bi-receipt"></i></div>
          <div class="stat-count">{{ fees().length }}</div>
          <div class="stat-label">Total Fee Records</div>
        </div>
      </div>

      <div class="quick-row">
        <a routerLink="/fees/collect" class="btn-ims btn-primary-ims">
          <i class="bi bi-plus-circle-fill"></i>Collect Fee
        </a>
        <a routerLink="/fees/history" class="btn-ims btn-outline-ims">
          <i class="bi bi-clock-history"></i>View All History
        </a>
      </div>

      <div class="ims-card">
        <div class="ims-card-header">
          <i class="bi bi-exclamation-triangle-fill" style="color:#f59e0b"></i>
          Pending &amp; Overdue
          <span class="badge-pill badge-yellow ms-auto">{{ unpaidFees().length }}</span>
        </div>
        <div class="table-responsive">
          <table class="ims-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th style="width:90px"></th>
              </tr>
            </thead>
            <tbody>
              @for (f of unpaidFees(); track f.id) {
                <tr>
                  <td style="font-weight:600;color:#f1f5f9">{{ f.studentName }}</td>
                  <td style="font-weight:700;color:#f1f5f9">{{ f.amount | currencyInr }}</td>
                  <td>{{ f.dueDate | date:'dd MMM yyyy' }}</td>
                  <td>
                    @if (f.status === 'Pending') {
                      <span class="badge-pill badge-yellow"><i class="bi bi-circle-fill" style="font-size:5px"></i>Pending</span>
                    } @else {
                      <span class="badge-pill badge-red"><i class="bi bi-circle-fill" style="font-size:5px"></i>Overdue</span>
                    }
                  </td>
                  <td>
                    <a routerLink="/fees/collect" class="btn-ims btn-sm-ims btn-primary-ims">Collect</a>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5">
                  <div class="empty-state">
                    <i class="bi bi-check2-circle" style="color:#10b981;opacity:.4"></i>
                    <div class="empty-state-title">All fees cleared!</div>
                    <div class="empty-state-sub">No pending or overdue records</div>
                  </div>
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `
})
export class FeeDashboardComponent implements OnInit {
  private svc = inject(FeesService);
  fees = signal<FeeRecord[]>([]);
  loading = signal(true);

  unpaidFees = computed(() => this.fees().filter(f => f.status !== 'Paid').slice(0, 15));
  totalCollected = computed(() => this.fees().filter(f => f.status === 'Paid').reduce((s, f) => s + f.amount, 0));
  pendingCount = computed(() => this.fees().filter(f => f.status === 'Pending').length);
  pendingAmount = computed(() => this.fees().filter(f => f.status === 'Pending').reduce((s, f) => s + f.amount, 0));
  overdueCount = computed(() => this.fees().filter(f => f.status === 'Overdue').length);
  overdueAmount = computed(() => this.fees().filter(f => f.status === 'Overdue').reduce((s, f) => s + f.amount, 0));

  ngOnInit() {
    this.svc.getHistory().subscribe({
      next: data => { this.fees.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
