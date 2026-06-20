import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StudentsService } from '../students.service';
import { Student } from '../../../core/models/student.model';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [RouterLink, CommonModule],
  styles: [`
    .search-wrap { position: relative; }
    .search-icon { position: absolute; left: 11px; top: 50%; transform: translateY(-50%); color: var(--text-muted); font-size: 13px; }
    .search-input {
      padding: 7px 13px 7px 34px;
      background: var(--bg-input); border: 1px solid var(--border-md);
      border-radius: 7px; font-size: 13px; width: 210px;
      color: var(--text); outline: none; transition: border-color .15s, box-shadow .15s; font-family: inherit;
    }
    .search-input::placeholder { color: var(--text-muted); }
    .search-input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-dim); }
    .avatar { width:32px;height:32px;border-radius:8px;flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800; }
    .action-btn { display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;border:1px solid var(--border);background:transparent;color:var(--text-muted);font-size:13px;cursor:pointer;text-decoration:none;transition:all .15s; }
    .action-btn.view:hover { background:var(--accent-dim);border-color:rgba(99,102,241,.25);color:var(--accent-text); }
    .action-btn.edit:hover { background:var(--yellow-dim);border-color:rgba(245,158,11,.2);color:var(--yellow); }
    .action-btn.del:hover  { background:var(--red-dim);border-color:rgba(239,68,68,.2);color:#f87171; }
    /* Delete confirm dialog */
    .confirm-overlay { position:fixed;inset:0;z-index:998;background:var(--bg-overlay);display:flex;align-items:center;justify-content:center;animation:fadeIn .15s ease; }
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    .confirm-box { background:var(--bg-card);border:1px solid var(--border-md);border-radius:14px;padding:24px;width:360px;box-shadow:0 24px 80px rgba(0,0,0,.5);animation:slideUp .15s ease; }
    @keyframes slideUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
    .confirm-icon { width:44px;height:44px;border-radius:11px;background:var(--red-dim);border:1px solid rgba(239,68,68,.2);display:flex;align-items:center;justify-content:center;font-size:20px;color:#f87171;margin-bottom:14px; }
    .confirm-title { font-size:15px;font-weight:700;color:var(--text);margin-bottom:6px; }
    .confirm-msg { font-size:13px;color:var(--text-sub);margin-bottom:20px; }
    .confirm-actions { display:flex;gap:10px;justify-content:flex-end; }
    .spin-sm { display:inline-block;width:13px;height:13px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .65s linear infinite; }
    @keyframes spin{to{transform:rotate(360deg)}}
  `],
  template: `
    <div class="page-header">
      <div class="page-title">
        <div class="page-title-icon"><i class="bi bi-people-fill"></i></div>
        Students
        <span class="badge-pill badge-blue">{{ students().length }}</span>
      </div>
      <div class="d-flex align-items-center gap-3">
        <div class="search-wrap">
          <i class="search-icon bi bi-search"></i>
          <input class="search-input" [value]="q()" (input)="q.set($any($event.target).value)" placeholder="Filter list...">
        </div>
        <a routerLink="/students/new" class="btn-ims btn-primary-ims">
          <i class="bi bi-plus-lg"></i>Enroll Student
        </a>
      </div>
    </div>

    @if (loading()) {
      <div class="ims-spinner"><div class="spinner-ring"></div></div>
    } @else if (error()) {
      <div class="ims-alert ims-alert-error"><i class="bi bi-exclamation-circle"></i>{{ error() }}</div>
    } @else {
      <div class="ims-card">
        <div class="table-responsive">
          <table class="ims-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>Batch</th>
                <th>Course</th>
                <th>Enrolled</th>
                <th>Status</th>
                <th style="width:96px">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of filtered(); track s.id) {
                <tr>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      <div class="avatar" [style.background]="avatarBg(s.name)" [style.color]="avatarFg(s.name)">
                        {{ s.name.charAt(0).toUpperCase() }}
                      </div>
                      <div>
                        <div style="font-weight:600;color:var(--text);font-size:13px;line-height:1.3">{{ s.name }}</div>
                        <div style="font-size:11px;color:var(--text-muted)">{{ s.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>{{ s.phone }}</td>
                  <td style="font-weight:500;color:var(--text-sub)">{{ s.batchName }}</td>
                  <td>{{ s.courseName }}</td>
                  <td>{{ s.enrollDate | date:'dd MMM yyyy' }}</td>
                  <td>
                    @if (s.isActive) {
                      <span class="badge-pill badge-green"><i class="bi bi-circle-fill" style="font-size:5px"></i>Active</span>
                    } @else {
                      <span class="badge-pill badge-gray"><i class="bi bi-circle-fill" style="font-size:5px"></i>Inactive</span>
                    }
                  </td>
                  <td>
                    <div class="d-flex gap-1">
                      <a [routerLink]="['/students', s.id]" class="action-btn view" title="View"><i class="bi bi-eye"></i></a>
                      <a [routerLink]="['/students', s.id, 'edit']" class="action-btn edit" title="Edit"><i class="bi bi-pencil"></i></a>
                      <button class="action-btn del" title="Delete" (click)="confirmDelete(s)"><i class="bi bi-trash"></i></button>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="7">
                  <div class="empty-state">
                    <i class="bi bi-people"></i>
                    <div class="empty-state-title">No students found</div>
                    <div class="empty-state-sub">Enroll your first student to get started.</div>
                  </div>
                </td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    @if (deleteTarget()) {
      <div class="confirm-overlay" (click)="cancelDelete()">
        <div class="confirm-box" (click)="$event.stopPropagation()">
          <div class="confirm-icon"><i class="bi bi-trash-fill"></i></div>
          <div class="confirm-title">Delete Student?</div>
          <div class="confirm-msg">
            "<strong>{{ deleteTarget()!.name }}</strong>" aur unke saare fee records permanently delete ho jayenge. Yeh action undo nahi hoga.
          </div>
          <div class="confirm-actions">
            <button class="btn-ims btn-outline-ims" (click)="cancelDelete()">Cancel</button>
            <button class="btn-ims btn-danger-ims" (click)="doDelete()" [disabled]="deleting()">
              @if (deleting()) { <span class="spin-sm"></span>Deleting... }
              @else { <i class="bi bi-trash"></i>Delete }
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class StudentListComponent implements OnInit {
  private svc = inject(StudentsService);
  students = signal<Student[]>([]);
  loading = signal(true);
  error = signal('');
  q = signal('');
  deleteTarget = signal<Student | null>(null);
  deleting = signal(false);

  filtered = computed(() => {
    const t = this.q().toLowerCase();
    return t ? this.students().filter(s =>
      s.name.toLowerCase().includes(t) || s.email.toLowerCase().includes(t) || (s.batchName ?? '').toLowerCase().includes(t)
    ) : this.students();
  });

  private readonly PALETTES = [
    ['rgba(99,102,241,.18)','#818cf8'],['rgba(16,185,129,.15)','#34d399'],
    ['rgba(245,158,11,.15)','#fcd34d'],['rgba(239,68,68,.15)','#f87171'],
    ['rgba(59,130,246,.15)','#93c5fd'],['rgba(139,92,246,.15)','#c4b5fd'],
  ];
  avatarBg(n: string) { return this.PALETTES[n.charCodeAt(0) % this.PALETTES.length][0]; }
  avatarFg(n: string) { return this.PALETTES[n.charCodeAt(0) % this.PALETTES.length][1]; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next: d => { this.students.set(d); this.loading.set(false); },
      error: () => { this.error.set('Failed to load students.'); this.loading.set(false); }
    });
  }

  confirmDelete(s: Student) { this.deleteTarget.set(s); }
  cancelDelete() { this.deleteTarget.set(null); }

  doDelete() {
    const t = this.deleteTarget();
    if (!t) return;
    this.deleting.set(true);
    this.svc.delete(t.id).subscribe({
      next: () => { this.deleting.set(false); this.deleteTarget.set(null); this.load(); },
      error: () => { this.deleting.set(false); this.error.set('Delete failed. Student may have active records.'); this.deleteTarget.set(null); }
    });
  }
}
