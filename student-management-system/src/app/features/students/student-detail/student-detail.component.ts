import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StudentsService } from '../students.service';
import { FeesService } from '../../fees/fees.service';
import { Student } from '../../../core/models/student.model';
import { FeeRecord } from '../../../core/models/fee.model';
import { CurrencyInrPipe } from '../../../shared/pipes/currency-inr.pipe';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [RouterLink, CommonModule, CurrencyInrPipe],
  template: `
    <div class="mb-4 d-flex justify-content-between">
      <a routerLink="/students" class="btn btn-outline-secondary btn-sm">
        <i class="bi bi-arrow-left me-1"></i>Back
      </a>
      @if (student()) {
        <a [routerLink]="['/students', student()!.id, 'edit']" class="btn btn-outline-primary btn-sm">
          <i class="bi bi-pencil me-1"></i>Edit
        </a>
      }
    </div>

    @if (loading()) {
      <div class="text-center py-5"><div class="spinner-border text-primary"></div></div>
    } @else if (student()) {
      <div class="row g-4">
        <div class="col-md-4">
          <div class="card shadow-sm">
            <div class="card-header bg-primary text-white">
              <h5 class="mb-0"><i class="bi bi-person-circle me-2"></i>{{ student()!.name }}</h5>
            </div>
            <div class="card-body">
              <dl class="row mb-0">
                <dt class="col-5">Phone</dt><dd class="col-7">{{ student()!.phone }}</dd>
                <dt class="col-5">Email</dt><dd class="col-7">{{ student()!.email }}</dd>
                <dt class="col-5">Batch</dt><dd class="col-7">{{ student()!.batchName }}</dd>
                <dt class="col-5">Course</dt><dd class="col-7">{{ student()!.courseName }}</dd>
                <dt class="col-5">Enrolled</dt><dd class="col-7">{{ student()!.enrollDate | date:'dd MMM yyyy' }}</dd>
                <dt class="col-5">Status</dt>
                <dd class="col-7">
                  <span class="badge" [class.bg-success]="student()!.isActive" [class.bg-secondary]="!student()!.isActive">
                    {{ student()!.isActive ? 'Active' : 'Inactive' }}
                  </span>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div class="col-md-8">
          <div class="card shadow-sm">
            <div class="card-header"><h6 class="mb-0">Fee History</h6></div>
            <div class="card-body p-0">
              <table class="table table-sm mb-0">
                <thead class="table-light">
                  <tr><th>Due Date</th><th>Amount</th><th>Status</th><th>Paid On</th></tr>
                </thead>
                <tbody>
                  @for (f of fees(); track f.id) {
                    <tr>
                      <td>{{ f.dueDate | date:'dd MMM yyyy' }}</td>
                      <td>{{ f.amount | currencyInr }}</td>
                      <td>
                        <span class="badge"
                          [class.bg-success]="f.status === 'Paid'"
                          [class.bg-warning]="f.status === 'Pending'"
                          [class.bg-danger]="f.status === 'Overdue'">
                          {{ f.status }}
                        </span>
                      </td>
                      <td>{{ f.payments[0]?.paidDate ? (f.payments[0].paidDate | date:'dd MMM yyyy') : '-' }}</td>
                    </tr>
                  } @empty {
                    <tr><td colspan="4" class="text-center text-muted py-3">No fee records found.</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class StudentDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private svc = inject(StudentsService);
  private feesSvc = inject(FeesService);

  student = signal<Student | null>(null);
  fees = signal<FeeRecord[]>([]);
  loading = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.svc.getById(id).subscribe(s => {
      this.student.set(s);
      this.feesSvc.getHistory(id).subscribe(f => {
        this.fees.set(f);
        this.loading.set(false);
      });
    });
  }
}
