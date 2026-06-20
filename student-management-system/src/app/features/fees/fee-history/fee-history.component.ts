import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeesService } from '../fees.service';
import { FeeRecord } from '../../../core/models/fee.model';
import { CurrencyInrPipe } from '../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-fee-history',
  standalone: true,
  imports: [CommonModule, CurrencyInrPipe],
  styles: [`
    .filter-bar { display: flex; gap: 6px; }
    .filter-btn {
      padding: 6px 14px; border-radius: 6px; border: 1px solid rgba(255,255,255,.07);
      background: transparent; font-size: 12px; font-weight: 600;
      color: #475569; cursor: pointer; transition: all .15s; font-family: inherit;
    }
    .filter-btn:hover { background: rgba(255,255,255,.05); color: #94a3b8; }
    .filter-btn.active-all   { background: rgba(99,102,241,.12); color: #a5b4fc; border-color: rgba(99,102,241,.2); }
    .filter-btn.active-paid  { background: rgba(16,185,129,.1);  color: #34d399; border-color: rgba(16,185,129,.2); }
    .filter-btn.active-pend  { background: rgba(245,158,11,.1);  color: #fcd34d; border-color: rgba(245,158,11,.2); }
    .filter-btn.active-over  { background: rgba(239,68,68,.1);   color: #f87171; border-color: rgba(239,68,68,.2); }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">
        <div class="page-title-icon"><i class="bi bi-clock-history"></i></div>
        Fee History
        <span class="badge-pill badge-blue">{{ filtered().length }}</span>
      </div>
      <div class="filter-bar">
        <button class="filter-btn" [class.active-all]="activeFilter===''" (click)="filter('')">All</button>
        <button class="filter-btn" [class.active-paid]="activeFilter==='Paid'" (click)="filter('Paid')">Paid</button>
        <button class="filter-btn" [class.active-pend]="activeFilter==='Pending'" (click)="filter('Pending')">Pending</button>
        <button class="filter-btn" [class.active-over]="activeFilter==='Overdue'" (click)="filter('Overdue')">Overdue</button>
      </div>
    </div>

    @if (loading()) {
      <div class="ims-spinner"><div class="spinner-ring"></div></div>
    } @else {
      <div class="ims-card">
        <div class="table-responsive">
          <table class="ims-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Paid On</th>
                <th>Mode</th>
              </tr>
            </thead>
            <tbody>
              @for (f of filtered(); track f.id) {
                <tr>
                  <td style="font-weight:600;color:#f1f5f9">{{ f.studentName }}</td>
                  <td style="font-weight:700;color:#f1f5f9">{{ f.amount | currencyInr }}</td>
                  <td>{{ f.dueDate | date:'dd MMM yyyy' }}</td>
                  <td>
                    @if (f.status === 'Paid') {
                      <span class="badge-pill badge-green"><i class="bi bi-check-circle-fill" style="font-size:9px"></i>Paid</span>
                    } @else if (f.status === 'Pending') {
                      <span class="badge-pill badge-yellow"><i class="bi bi-clock-fill" style="font-size:9px"></i>Pending</span>
                    } @else {
                      <span class="badge-pill badge-red"><i class="bi bi-exclamation-circle-fill" style="font-size:9px"></i>Overdue</span>
                    }
                  </td>
                  <td>{{ f.payments && f.payments[0]?.paidDate ? (f.payments[0].paidDate | date:'dd MMM yyyy') : '—' }}</td>
                  <td>
                    @if (f.payments && f.payments[0]?.mode) {
                      <span class="badge-pill badge-gray">{{ f.payments[0].mode }}</span>
                    } @else { <span>—</span> }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="6">
                  <div class="empty-state">
                    <i class="bi bi-clock-history"></i>
                    <div class="empty-state-title">No records found</div>
                    <div class="empty-state-sub">No fee records match this filter</div>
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
export class FeeHistoryComponent implements OnInit {
  private svc = inject(FeesService);
  fees = signal<FeeRecord[]>([]);
  filtered = signal<FeeRecord[]>([]);
  loading = signal(true);
  activeFilter = '';

  ngOnInit() {
    this.svc.getHistory().subscribe({
      next: data => { this.fees.set(data); this.filtered.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  filter(status: string) {
    this.activeFilter = status;
    this.filtered.set(status ? this.fees().filter(f => f.status === status) : this.fees());
  }
}
