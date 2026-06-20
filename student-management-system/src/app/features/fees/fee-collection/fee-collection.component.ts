import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FeesService } from '../fees.service';
import { StudentsService } from '../../students/students.service';
import { Student } from '../../../core/models/student.model';
import { FeeRecord } from '../../../core/models/fee.model';
import { CurrencyInrPipe } from '../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-fee-collection',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, CommonModule, CurrencyInrPipe],
  styles: [`
    .back-btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 13px; border-radius: 7px;
      border: 1px solid rgba(255,255,255,.08); background: transparent;
      font-size: 12.5px; font-weight: 500; color: #475569;
      text-decoration: none; transition: all .15s; margin-bottom: 22px; font-family: inherit;
    }
    .back-btn:hover { background: rgba(255,255,255,.04); color: #94a3b8; }
    .form-shell { max-width: 520px; }
    .form-card { background: #0d1117; border: 1px solid rgba(255,255,255,.07); border-radius: 12px; overflow: hidden; }
    .form-head {
      padding: 18px 22px; border-bottom: 1px solid rgba(255,255,255,.06);
      background: linear-gradient(135deg, rgba(16,185,129,.1) 0%, rgba(5,150,105,.06) 100%);
      display: flex; align-items: center; gap: 10px;
    }
    .form-head-icon {
      width: 34px; height: 34px; border-radius: 8px;
      background: linear-gradient(135deg, #10b981, #059669);
      display: flex; align-items: center; justify-content: center;
      font-size: 15px; color: #fff; box-shadow: 0 0 12px rgba(16,185,129,.3);
    }
    .form-head h5 { font-size: 14px; font-weight: 700; color: #f1f5f9; margin: 0; }
    .form-head p  { font-size: 11.5px; color: #475569; margin: 2px 0 0; }
    .form-body { padding: 22px; }
    .fee-tag {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 9px 14px; border-radius: 7px;
      background: rgba(16,185,129,.08);
      border: 1px solid rgba(16,185,129,.18);
      font-size: 13.5px; font-weight: 700; color: #34d399;
      margin-bottom: 16px;
    }
    .mode-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 10px; }
    .mode-option { display: none; }
    .mode-label {
      display: flex; flex-direction: column; align-items: center; gap: 6px;
      padding: 14px 8px; border-radius: 8px;
      border: 1px solid rgba(255,255,255,.07);
      background: rgba(255,255,255,.02);
      cursor: pointer; transition: all .15s;
      font-size: 12px; font-weight: 600; color: #475569;
    }
    .mode-label i { font-size: 22px; }
    .mode-option:checked + .mode-label {
      background: rgba(16,185,129,.1);
      border-color: rgba(16,185,129,.3);
      color: #34d399;
    }
    .submit-btn {
      width: 100%; padding: 12px; border: none; border-radius: 7px;
      background: linear-gradient(135deg, #10b981, #059669);
      color: #fff; font-size: 14px; font-weight: 700; font-family: inherit;
      cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
      transition: all .18s; box-shadow: 0 0 0 rgba(16,185,129,.0);
    }
    .submit-btn:hover:not(:disabled) { box-shadow: 0 0 24px rgba(16,185,129,.35); transform: translateY(-1px); }
    .submit-btn:disabled { opacity: .6; cursor: not-allowed; }
    .spin-sm { display: inline-block; width: 14px; height: 14px; border: 2px solid rgba(255,255,255,.3); border-top-color: #fff; border-radius: 50%; animation: spin .65s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
  template: `
    <a routerLink="/fees" class="back-btn"><i class="bi bi-arrow-left"></i>Dashboard</a>

    <div class="page-header" style="margin-bottom:20px">
      <div class="page-title">
        <div class="page-title-icon" style="background:rgba(16,185,129,.12);color:#34d399;border-color:rgba(16,185,129,.2)">
          <i class="bi bi-receipt"></i>
        </div>
        Collect Fee
      </div>
    </div>

    @if (success()) {
      <div class="ims-alert ims-alert-success" style="max-width:520px;margin-bottom:16px">
        <i class="bi bi-check-circle-fill"></i>Payment collected successfully!
      </div>
    }
    @if (error()) {
      <div class="ims-alert ims-alert-error" style="max-width:520px;margin-bottom:16px">
        <i class="bi bi-exclamation-circle"></i>{{ error() }}
      </div>
    }

    <div class="form-shell">
      <div class="form-card">
        <div class="form-head">
          <div class="form-head-icon"><i class="bi bi-receipt"></i></div>
          <div>
            <h5>Fee Collection</h5>
            <p>Select student → fee record → collect payment</p>
          </div>
        </div>
        <div class="form-body">
          <div class="form-group">
            <label class="ims-label">Student</label>
            <select class="ims-select" (change)="onStudentChange($event)">
              <option value="" style="background:#0d1117">Choose student...</option>
              @for (s of students(); track s.id) {
                <option [value]="s.id" style="background:#0d1117">{{ s.name }} — {{ s.batchName }}</option>
              }
            </select>
          </div>

          @if (pendingFees().length > 0) {
            <div class="form-group">
              <label class="ims-label">Fee Record</label>
              <select class="ims-select" (change)="onFeeChange($event)">
                <option value="" style="background:#0d1117">Choose fee record...</option>
                @for (f of pendingFees(); track f.id) {
                  <option [value]="f.id" style="background:#0d1117">{{ f.dueDate | date:'MMM yyyy' }} — {{ f.amount | currencyInr }} ({{ f.status }})</option>
                }
              </select>
            </div>
          } @else if (selectedStudentId()) {
            <div class="ims-alert ims-alert-info">
              <i class="bi bi-info-circle"></i>No pending fee records for this student.
            </div>
          }

          @if (selectedFee()) {
            <div class="fee-tag">
              <i class="bi bi-tag-fill"></i>{{ selectedFee()!.amount | currencyInr }} due
            </div>
            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="form-group">
                <label class="ims-label">Amount (₹)</label>
                <input formControlName="paidAmount" type="number" class="ims-input" [placeholder]="selectedFee()!.amount.toString()">
              </div>
              <div class="form-group">
                <label class="ims-label">Payment Mode</label>
                <div class="mode-grid">
                  <label>
                    <input type="radio" formControlName="mode" value="Cash" class="mode-option">
                    <span class="mode-label"><i class="bi bi-cash-stack"></i>Cash</span>
                  </label>
                  <label>
                    <input type="radio" formControlName="mode" value="Online" class="mode-option">
                    <span class="mode-label"><i class="bi bi-phone-fill"></i>Online</span>
                  </label>
                  <label>
                    <input type="radio" formControlName="mode" value="Cheque" class="mode-option">
                    <span class="mode-label"><i class="bi bi-bank"></i>Cheque</span>
                  </label>
                </div>
              </div>
              <button type="submit" class="submit-btn" [disabled]="saving()">
                @if (saving()) { <span class="spin-sm"></span>Processing... }
                @else { <i class="bi bi-check-circle-fill"></i>Collect Payment }
              </button>
            </form>
          }
        </div>
      </div>
    </div>
  `
})
export class FeeCollectionComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(FeesService);
  private studentSvc = inject(StudentsService);

  students = signal<Student[]>([]);
  pendingFees = signal<FeeRecord[]>([]);
  selectedFee = signal<FeeRecord | null>(null);
  selectedStudentId = signal('');
  saving = signal(false);
  success = signal(false);
  error = signal('');

  form = this.fb.group({
    paidAmount: [0, [Validators.required, Validators.min(1)]],
    mode: ['Cash', Validators.required]
  });

  ngOnInit() { this.studentSvc.getAll().subscribe(s => this.students.set(s)); }

  onStudentChange(e: Event) {
    const id = (e.target as HTMLSelectElement).value;
    this.selectedStudentId.set(id);
    this.pendingFees.set([]); this.selectedFee.set(null); this.success.set(false);
    if (id) this.svc.getHistory(id).subscribe(fees => this.pendingFees.set(fees.filter(f => f.status !== 'Paid')));
  }

  onFeeChange(e: Event) {
    const fee = this.pendingFees().find(f => f.id === (e.target as HTMLSelectElement).value) ?? null;
    this.selectedFee.set(fee);
    if (fee) this.form.patchValue({ paidAmount: fee.amount });
  }

  submit() {
    if (!this.selectedFee() || this.form.invalid) return;
    this.saving.set(true); this.error.set(''); this.success.set(false);
    const v = this.form.value;
    this.svc.collectFee({ feeRecordId: this.selectedFee()!.id, paidAmount: v.paidAmount!, mode: v.mode! }).subscribe({
      next: () => { this.success.set(true); this.saving.set(false); this.selectedFee.set(null); this.pendingFees.set([]); this.selectedStudentId.set(''); },
      error: () => { this.error.set('Payment failed. Please try again.'); this.saving.set(false); }
    });
  }
}
