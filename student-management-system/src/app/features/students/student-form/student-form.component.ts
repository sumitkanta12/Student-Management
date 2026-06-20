import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { StudentsService } from '../students.service';
import { BatchesService } from '../../batches/batches.service';
import { Batch } from '../../../core/models/batch.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterLink],
  styles: [`
    .back-btn { display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:7px;border:1px solid var(--border-md);background:transparent;font-size:12.5px;font-weight:500;color:var(--text-sub);text-decoration:none;transition:all .15s;margin-bottom:22px;font-family:inherit; }
    .back-btn:hover { background:var(--bg-elevated);color:var(--text); }
    .form-shell { max-width:580px; }
    .form-card { background:var(--bg-card);border:1px solid var(--border);border-radius:12px;overflow:hidden; }
    .form-head { padding:18px 22px;border-bottom:1px solid var(--border);background:linear-gradient(135deg,var(--accent-dim),rgba(139,92,246,.06));display:flex;align-items:center;gap:10px; }
    .form-head-icon { width:34px;height:34px;border-radius:8px;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:15px;color:#fff;box-shadow:0 0 12px rgba(99,102,241,.3); }
    .form-head h5 { font-size:14px;font-weight:700;color:var(--text);margin:0; }
    .form-head p  { font-size:11.5px;color:var(--text-muted);margin:2px 0 0; }
    .form-body { padding:22px; }
    .row-2 { display:grid;grid-template-columns:1fr 1fr;gap:14px; }
    .toggle-row { display:flex;align-items:center;gap:10px;padding:12px 13px;border-radius:7px;background:var(--bg-elevated);border:1px solid var(--border); }
    .toggle-row input[type=checkbox] { width:15px;height:15px;accent-color:var(--accent); }
    .toggle-label { font-size:13px;font-weight:500;color:var(--text-sub); }
    .form-actions { display:flex;gap:10px;padding-top:4px; }
    .spin-sm { display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .65s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg)}}
  `],
  template: `
    <a routerLink="/students" class="back-btn"><i class="bi bi-arrow-left"></i>Students</a>

    <div class="form-shell">
      <div class="form-card">
        <div class="form-head">
          <div class="form-head-icon"><i class="bi bi-{{ isEdit ? 'pencil' : 'person-plus-fill' }}"></i></div>
          <div>
            <h5>{{ isEdit ? 'Edit Student' : 'Enroll New Student' }}</h5>
            <p>{{ isEdit ? 'Update student details' : 'Fills in auto-generates monthly fee records' }}</p>
          </div>
        </div>
        <div class="form-body">
          @if (serverError()) {
            <div class="ims-alert ims-alert-error"><i class="bi bi-exclamation-circle"></i>{{ serverError() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="row-2">
              <div class="form-group">
                <label class="ims-label">Full Name *</label>
                <input formControlName="name" [class.invalid]="dirty('name')" class="ims-input" placeholder="Student full name">
                @if (dirty('name') && err('name', 'required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Name is required</div> }
                @if (dirty('name') && err('name', 'minlength')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>At least 2 characters</div> }
              </div>
              <div class="form-group">
                <label class="ims-label">Phone *</label>
                <input formControlName="phone" [class.invalid]="dirty('phone')" class="ims-input" placeholder="10-digit number" maxlength="10">
                @if (dirty('phone') && err('phone', 'required'))  { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Phone is required</div> }
                @if (dirty('phone') && err('phone', 'pattern'))   { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Enter valid 10-digit number</div> }
              </div>
            </div>
            <div class="form-group">
              <label class="ims-label">Email Address *</label>
              <input formControlName="email" type="email" [class.invalid]="dirty('email')" class="ims-input" placeholder="student@email.com">
              @if (dirty('email') && err('email', 'required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Email is required</div> }
              @if (dirty('email') && err('email', 'email'))   { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Enter a valid email address</div> }
            </div>
            <div class="form-group">
              <label class="ims-label">Batch *</label>
              <select formControlName="batchId" [class.invalid]="dirty('batchId')" class="ims-select">
                <option value="">Select batch...</option>
                @for (b of batches(); track b.id) {
                  <option [value]="b.id">{{ b.name }} — {{ b.courseName }}</option>
                }
              </select>
              @if (dirty('batchId') && err('batchId', 'required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Please select a batch</div> }
            </div>
            @if (!isEdit) {
              <div class="form-group">
                <label class="ims-label">Enrollment Date *</label>
                <input formControlName="enrollDate" type="date" [class.invalid]="dirty('enrollDate')" class="ims-input">
                @if (dirty('enrollDate') && err('enrollDate', 'required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Enrollment date is required</div> }
              </div>
            }
            @if (isEdit) {
              <div class="form-group">
                <div class="toggle-row">
                  <input formControlName="isActive" type="checkbox" id="activeChk">
                  <label class="toggle-label" for="activeChk">Student is currently active</label>
                </div>
              </div>
            }
            <div class="form-actions">
              <button type="submit" class="btn-ims btn-primary-ims" [disabled]="saving()">
                @if (saving()) { <span class="spin-sm"></span>Saving... }
                @else { <i class="bi bi-{{ isEdit ? 'check-lg' : 'person-check-fill' }}"></i>{{ isEdit ? 'Update Student' : 'Enroll Student' }} }
              </button>
              <a routerLink="/students" class="btn-ims btn-outline-ims">Cancel</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class StudentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(StudentsService);
  private batchSvc = inject(BatchesService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  batches = signal<Batch[]>([]);
  saving = signal(false);
  serverError = signal('');
  isEdit = false;
  studentId = '';

  form = this.fb.group({
    name:       ['', [Validators.required, Validators.minLength(2)]],
    phone:      ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
    email:      ['', [Validators.required, Validators.email]],
    batchId:    ['', [Validators.required]],
    enrollDate: [new Date().toISOString().substring(0, 10), [Validators.required]],
    isActive:   [true]
  });

  f(name: string) { return this.form.get(name)!; }
  dirty(name: string) { return this.f(name).invalid && (this.f(name).dirty || this.f(name).touched); }
  err(name: string, type: string) { return this.f(name).hasError(type); }

  ngOnInit() {
    this.batchSvc.getAll().subscribe(b => this.batches.set(b));
    this.studentId = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.studentId) {
      this.isEdit = true;
      this.svc.getById(this.studentId).subscribe(s =>
        this.form.patchValue({ name: s.name, phone: s.phone, email: s.email, batchId: s.batchId, isActive: s.isActive })
      );
    }
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    if (this.isEdit) {
      this.svc.update(this.studentId, { name: v.name!, phone: v.phone!, email: v.email!, batchId: v.batchId!, isActive: v.isActive! })
        .subscribe({ next: () => this.router.navigate(['/students']), error: () => { this.serverError.set('Update failed. Please try again.'); this.saving.set(false); } });
    } else {
      this.svc.enroll({ name: v.name!, phone: v.phone!, email: v.email!, batchId: v.batchId!, enrollDate: v.enrollDate! })
        .subscribe({ next: () => this.router.navigate(['/students']), error: (e) => { this.serverError.set(e.error?.message ?? 'Enrollment failed.'); this.saving.set(false); } });
    }
  }
}
