import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { BatchesService } from '../batches.service';
import { Batch, Course } from '../../../core/models/batch.model';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styles: [`
    .batch-grid { display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:14px; }
    .batch-card { background:var(--bg-card);border:1px solid var(--border);border-radius:12px;overflow:hidden;transition:border-color .2s,transform .2s,box-shadow .2s; }
    .batch-card:hover { border-color:rgba(99,102,241,.25);transform:translateY(-2px);box-shadow:var(--shadow-lg); }
    .card-top { height:3px;background:linear-gradient(90deg,#6366f1,#8b5cf6,#a78bfa); }
    .card-body { padding:16px 18px; }
    .batch-name { font-size:14.5px;font-weight:700;color:var(--text);margin-bottom:3px; }
    .batch-course { font-size:11.5px;color:var(--text-muted);margin-bottom:14px;display:flex;align-items:center;gap:5px; }
    .meta-list { display:flex;flex-direction:column;gap:8px; }
    .meta-row { display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text-sub); }
    .meta-row i { font-size:13px;width:16px;text-align:center;color:var(--text-muted);flex-shrink:0; }
    .card-foot { padding:11px 18px;border-top:1px solid var(--border);display:flex;gap:8px;background:var(--bg-elevated); }
    .icon-btn { display:inline-flex;align-items:center;gap:5px;padding:6px 12px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;border:none;transition:all .15s;font-family:inherit; }
    .icon-btn.edit { background:var(--accent-dim);color:var(--accent-text); }
    .icon-btn.edit:hover { background:var(--accent);color:#fff; }
    .icon-btn.del  { background:var(--red-dim);color:#f87171; }
    .icon-btn.del:hover  { background:var(--red);color:#fff; }
    .slide-panel { background:var(--bg-card);border:1px solid rgba(99,102,241,.2);border-radius:12px;overflow:hidden;margin-bottom:22px;box-shadow:0 0 0 3px rgba(99,102,241,.05); }
    .slide-head { padding:15px 20px;border-bottom:1px solid var(--border);background:linear-gradient(135deg,var(--accent-dim),rgba(139,92,246,.06));font-size:14px;font-weight:700;color:var(--text);display:flex;align-items:center;gap:8px; }
    .slide-body { padding:20px; }
    .row-2 { display:grid;grid-template-columns:1fr 1fr;gap:14px; }
    .form-actions { display:flex;gap:10px;padding-top:4px; }
    /* Delete confirm */
    .confirm-overlay { position:fixed;inset:0;z-index:998;background:var(--bg-overlay);display:flex;align-items:center;justify-content:center;animation:fadeIn .15s ease; }
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    .confirm-box { background:var(--bg-card);border:1px solid var(--border-md);border-radius:14px;padding:24px;width:360px;box-shadow:0 24px 80px rgba(0,0,0,.5); }
    .confirm-icon { width:44px;height:44px;border-radius:11px;background:var(--red-dim);border:1px solid rgba(239,68,68,.2);display:flex;align-items:center;justify-content:center;font-size:20px;color:#f87171;margin-bottom:14px; }
    .confirm-title { font-size:15px;font-weight:700;color:var(--text);margin-bottom:6px; }
    .confirm-msg { font-size:13px;color:var(--text-sub);margin-bottom:20px; }
    .confirm-actions { display:flex;gap:10px;justify-content:flex-end; }
  `],
  template: `
    <div class="page-header">
      <div class="page-title">
        <div class="page-title-icon"><i class="bi bi-grid-3x3-gap-fill"></i></div>
        Batches
        <span class="badge-pill badge-blue">{{ batches().length }}</span>
      </div>
      <button class="btn-ims btn-primary-ims" (click)="openForm()">
        <i class="bi bi-plus-lg"></i>Add Batch
      </button>
    </div>

    @if (showForm()) {
      <div class="slide-panel">
        <div class="slide-head">
          <i class="bi bi-{{ editId() ? 'pencil' : 'plus-circle-fill' }}"></i>
          {{ editId() ? 'Edit Batch' : 'New Batch' }}
        </div>
        <div class="slide-body">
          @if (submitError()) {
            <div class="ims-alert ims-alert-error" style="margin-bottom:16px"><i class="bi bi-exclamation-circle"></i>{{ submitError() }}</div>
          }
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="row-2">
              <div class="form-group">
                <label class="ims-label">Batch Name *</label>
                <input formControlName="name" [class.invalid]="dirty('name')" class="ims-input" placeholder="e.g. Batch A Morning">
                @if (dirty('name') && err('name','required'))   { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Batch name is required</div> }
                @if (dirty('name') && err('name','minlength'))  { <div class="field-error"><i class="bi bi-exclamation-circle"></i>At least 2 characters</div> }
              </div>
              <div class="form-group">
                <label class="ims-label">Course *</label>
                <select formControlName="courseId" [class.invalid]="dirty('courseId')" class="ims-select">
                  <option value="">Select course...</option>
                  @for (c of courses(); track c.id) {
                    <option [value]="c.id">{{ c.name }} ({{ c.durationMonths }}m)</option>
                  }
                </select>
                @if (dirty('courseId') && err('courseId','required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Please select a course</div> }
              </div>
            </div>
            <div class="form-group">
              <label class="ims-label">Teacher Name *</label>
              <input formControlName="teacherName" [class.invalid]="dirty('teacherName')" class="ims-input" placeholder="Teacher's full name">
              @if (dirty('teacherName') && err('teacherName','required'))  { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Teacher name is required</div> }
              @if (dirty('teacherName') && err('teacherName','minlength')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>At least 2 characters</div> }
            </div>
            <div class="row-2">
              <div class="form-group">
                <label class="ims-label">Start Date *</label>
                <input formControlName="startDate" type="date" [class.invalid]="dirty('startDate')" class="ims-input">
                @if (dirty('startDate') && err('startDate','required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Start date is required</div> }
              </div>
              <div class="form-group">
                <label class="ims-label">Start Time *</label>
                <input formControlName="startTime" type="time" [class.invalid]="dirty('startTime')" class="ims-input">
                @if (dirty('startTime') && err('startTime','required')) { <div class="field-error"><i class="bi bi-exclamation-circle"></i>Start time is required</div> }
              </div>
            </div>
            <div class="form-actions">
              <button type="submit" class="btn-ims btn-primary-ims">
                <i class="bi bi-check-lg"></i>Save Batch
              </button>
              <button type="button" class="btn-ims btn-outline-ims" (click)="cancelForm()">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (loading()) {
      <div class="ims-spinner"><div class="spinner-ring"></div></div>
    } @else if (batches().length === 0 && !showForm()) {
      <div class="ims-card" style="padding:52px;text-align:center">
        <i class="bi bi-grid-3x3-gap" style="font-size:38px;opacity:.15;display:block;margin-bottom:12px;color:var(--text-sub)"></i>
        <div style="font-weight:600;color:var(--text-sub);margin-bottom:4px">No batches yet</div>
        <div style="font-size:12.5px;color:var(--text-muted)">Create your first batch to start enrolling students.</div>
      </div>
    } @else {
      <div class="batch-grid">
        @for (b of batches(); track b.id) {
          <div class="batch-card">
            <div class="card-top"></div>
            <div class="card-body">
              <div class="batch-name">{{ b.name }}</div>
              <div class="batch-course"><i class="bi bi-book-fill"></i>{{ b.courseName }}</div>
              <div class="meta-list">
                <div class="meta-row"><i class="bi bi-person-fill"></i><span>{{ b.teacherName }}</span></div>
                <div class="meta-row"><i class="bi bi-calendar-event-fill"></i><span>{{ b.startDate | date:'dd MMM yyyy' }}</span></div>
                <div class="meta-row"><i class="bi bi-clock-fill"></i><span>{{ b.startTime }}</span></div>
                <div class="meta-row"><i class="bi bi-people-fill"></i>
                  <span class="badge-pill badge-blue">{{ b.studentCount }} students</span>
                </div>
              </div>
            </div>
            <div class="card-foot">
              <button class="icon-btn edit" (click)="edit(b)"><i class="bi bi-pencil"></i>Edit</button>
              <button class="icon-btn del"  (click)="confirmDelete(b)"><i class="bi bi-trash"></i>Delete</button>
            </div>
          </div>
        }
      </div>
    }

    @if (deleteTarget()) {
      <div class="confirm-overlay" (click)="cancelDelete()">
        <div class="confirm-box" (click)="$event.stopPropagation()">
          <div class="confirm-icon"><i class="bi bi-trash-fill"></i></div>
          <div class="confirm-title">Delete Batch?</div>
          <div class="confirm-msg">"<strong>{{ deleteTarget()!.name }}</strong>" delete ho jayega. Agar koi student is batch mein enrolled hai toh delete nahi hoga.</div>
          <div class="confirm-actions">
            <button class="btn-ims btn-outline-ims" (click)="cancelDelete()">Cancel</button>
            <button class="btn-ims btn-danger-ims" (click)="doDelete()"><i class="bi bi-trash"></i>Delete</button>
          </div>
        </div>
      </div>
    }
  `
})
export class BatchListComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(BatchesService);

  batches = signal<Batch[]>([]);
  courses = signal<Course[]>([]);
  loading = signal(true);
  showForm = signal(false);
  editId = signal('');
  submitError = signal('');
  deleteTarget = signal<Batch | null>(null);

  form = this.fb.group({
    name:        ['', [Validators.required, Validators.minLength(2)]],
    courseId:    ['', [Validators.required]],
    teacherName: ['', [Validators.required, Validators.minLength(2)]],
    startDate:   [new Date().toISOString().substring(0, 10), [Validators.required]],
    startTime:   ['09:00', [Validators.required]]
  });

  f(name: string)   { return this.form.get(name)!; }
  dirty(name: string) { return this.f(name).invalid && (this.f(name).dirty || this.f(name).touched); }
  err(name: string, type: string) { return this.f(name).hasError(type); }

  ngOnInit() { this.svc.getCourses().subscribe(c => this.courses.set(c)); this.loadBatches(); }

  openForm() { this.showForm.set(true); }

  loadBatches() {
    this.loading.set(true);
    this.svc.getAll().subscribe({ next: b => { this.batches.set(b); this.loading.set(false); }, error: () => this.loading.set(false) });
  }

  edit(b: Batch) {
    this.editId.set(b.id); this.showForm.set(true);
    this.form.patchValue({ name: b.name, courseId: b.courseId, teacherName: b.teacherName, startDate: b.startDate.substring(0,10), startTime: b.startTime });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelForm() { this.showForm.set(false); this.editId.set(''); this.submitError.set(''); this.form.reset(); }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.submitError.set('');
    const v = this.form.value;
    const rawTime = v.startTime!;
    const data = { name: v.name!, courseId: v.courseId!, teacherName: v.teacherName!, startDate: v.startDate!, startTime: rawTime.length === 5 ? rawTime + ':00' : rawTime };
    const obs = this.editId() ? this.svc.update(this.editId(), data) : this.svc.create(data);
    obs.subscribe({
      next: () => { this.cancelForm(); this.loadBatches(); },
      error: (err) => {
        const d = err.error?.errors ? Object.values(err.error.errors).flat().join(', ') : (err.error?.message ?? 'Save failed.');
        this.submitError.set(d as string);
      }
    });
  }

  confirmDelete(b: Batch) { this.deleteTarget.set(b); }
  cancelDelete() { this.deleteTarget.set(null); }
  doDelete() {
    const t = this.deleteTarget();
    if (!t) return;
    this.svc.delete(t.id).subscribe({ next: () => { this.deleteTarget.set(null); this.loadBatches(); }, error: () => { this.deleteTarget.set(null); this.submitError.set('Delete failed. Batch may have enrolled students.'); } });
  }
}
