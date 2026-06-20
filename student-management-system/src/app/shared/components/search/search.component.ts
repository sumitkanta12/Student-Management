import { Component, inject, signal, computed, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StudentsService } from '../../../features/students/students.service';
import { BatchesService } from '../../../features/batches/batches.service';
import { Student } from '../../../core/models/student.model';
import { Batch } from '../../../core/models/batch.model';

interface Result { id: string; title: string; sub: string; type: 'Student'|'Batch'; icon: string; bg: string; link: string[]; }

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (open()) {
      <div class="search-overlay" (mousedown)="onOverlayClick($event)">
        <div class="search-box" #box>
          <div class="search-input-wrap">
            <i class="bi bi-search"></i>
            <input #inp class="search-input-inner" [value]="q()"
              (input)="q.set($any($event.target).value)"
              (keydown)="onKey($event)"
              placeholder="Search students, batches...">
            <span class="search-kbd">ESC</span>
          </div>

          @if (q().length >= 1) {
            @if (results().length === 0) {
              <div class="search-empty">
                <i class="bi bi-search" style="font-size:22px;display:block;margin-bottom:8px;opacity:.3"></i>
                No results for "<strong>{{ q() }}</strong>"
              </div>
            } @else {
              @if (studentResults().length > 0) {
                <div class="search-section-label">Students</div>
                @for (r of studentResults(); track r.id; let i = $index) {
                  <div class="search-result" [class.active]="activeIndex() === i"
                    (mouseenter)="activeIndex.set(i)" (click)="navigate(r)">
                    <div class="result-icon" [style.background]="r.bg">
                      <i [class]="'bi ' + r.icon" [style.color]="iconColor(r.bg)"></i>
                    </div>
                    <div>
                      <div class="result-title" [innerHTML]="highlight(r.title)"></div>
                      <div class="result-sub">{{ r.sub }}</div>
                    </div>
                    <span class="result-type">{{ r.type }}</span>
                  </div>
                }
              }
              @if (batchResults().length > 0) {
                <div class="search-section-label">Batches</div>
                @for (r of batchResults(); track r.id; let i = $index) {
                  <div class="search-result" [class.active]="activeIndex() === studentResults().length + i"
                    (mouseenter)="activeIndex.set(studentResults().length + i)" (click)="navigate(r)">
                    <div class="result-icon" [style.background]="r.bg">
                      <i [class]="'bi ' + r.icon" [style.color]="iconColor(r.bg)"></i>
                    </div>
                    <div>
                      <div class="result-title" [innerHTML]="highlight(r.title)"></div>
                      <div class="result-sub">{{ r.sub }}</div>
                    </div>
                    <span class="result-type">{{ r.type }}</span>
                  </div>
                }
              }
            }
          } @else {
            <div class="search-empty" style="padding:20px 16px">
              <span style="font-size:13px;color:var(--text-muted)">Type to search students and batches...</span>
            </div>
          }

          <div class="search-footer">
            <span class="search-footer-key"><kbd class="search-kbd">↑↓</kbd> Navigate</span>
            <span class="search-footer-key"><kbd class="search-kbd">↵</kbd> Open</span>
            <span class="search-footer-key"><kbd class="search-kbd">ESC</kbd> Close</span>
          </div>
        </div>
      </div>
    }
  `
})
export class SearchComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private studentSvc = inject(StudentsService);
  private batchSvc = inject(BatchesService);

  open = signal(false);
  q = signal('');
  activeIndex = signal(0);

  private students: Student[] = [];
  private batches: Batch[] = [];

  studentResults = computed<Result[]>(() => {
    if (!this.q()) return [];
    const t = this.q().toLowerCase();
    return this.students.filter(s =>
      s.name.toLowerCase().includes(t) || s.email.toLowerCase().includes(t) || s.phone?.includes(t)
    ).slice(0, 5).map(s => ({
      id: s.id, title: s.name, sub: s.email + (s.batchName ? ' · ' + s.batchName : ''),
      type: 'Student' as const, icon: 'bi-person-fill',
      bg: 'rgba(99,102,241,.12)', link: ['/students', s.id]
    }));
  });

  batchResults = computed<Result[]>(() => {
    if (!this.q()) return [];
    const t = this.q().toLowerCase();
    return this.batches.filter(b =>
      b.name.toLowerCase().includes(t) || b.teacherName?.toLowerCase().includes(t) || b.courseName?.toLowerCase().includes(t)
    ).slice(0, 4).map(b => ({
      id: b.id, title: b.name, sub: b.courseName + (b.teacherName ? ' · ' + b.teacherName : ''),
      type: 'Batch' as const, icon: 'bi-grid-3x3-gap-fill',
      bg: 'rgba(16,185,129,.12)', link: ['/batches']
    }));
  });

  results = computed(() => [...this.studentResults(), ...this.batchResults()]);

  ngOnInit() {
    this.studentSvc.getAll().subscribe(s => this.students = s);
    this.batchSvc.getAll().subscribe(b => this.batches = b);
  }

  ngOnDestroy() {}

  @HostListener('window:keydown', ['$event'])
  onWindowKey(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); this.show(); }
    if (e.key === 'Escape' && this.open()) this.hide();
  }

  show() { this.open.set(true); this.q.set(''); this.activeIndex.set(0); setTimeout(() => (document.querySelector('.search-input-inner') as HTMLElement)?.focus(), 50); }
  hide() { this.open.set(false); this.q.set(''); }

  onOverlayClick(e: MouseEvent) {
    const box = document.querySelector('.search-box');
    if (box && !box.contains(e.target as Node)) this.hide();
  }

  onKey(e: KeyboardEvent) {
    const total = this.results().length;
    if (e.key === 'ArrowDown') { e.preventDefault(); this.activeIndex.update(i => Math.min(i + 1, total - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); this.activeIndex.update(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && total > 0) { const r = this.results()[this.activeIndex()]; if (r) this.navigate(r); }
  }

  navigate(r: Result) { this.router.navigate(r.link); this.hide(); }

  highlight(text: string): string {
    const q = this.q();
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return text.slice(0, idx) + `<mark class="hl">${text.slice(idx, idx + q.length)}</mark>` + text.slice(idx + q.length);
  }

  iconColor(bg: string) { return bg.includes('99,102,241') ? '#818cf8' : '#34d399'; }
}
