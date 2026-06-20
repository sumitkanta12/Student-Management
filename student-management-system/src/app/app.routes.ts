import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./shared/components/layout/layout.component').then(m => m.LayoutComponent),
    children: [
      { path: '', redirectTo: 'students', pathMatch: 'full' },
      {
        path: 'students',
        loadComponent: () => import('./features/students/student-list/student-list.component').then(m => m.StudentListComponent)
      },
      {
        path: 'students/new',
        loadComponent: () => import('./features/students/student-form/student-form.component').then(m => m.StudentFormComponent)
      },
      {
        path: 'students/:id',
        loadComponent: () => import('./features/students/student-detail/student-detail.component').then(m => m.StudentDetailComponent)
      },
      {
        path: 'students/:id/edit',
        loadComponent: () => import('./features/students/student-form/student-form.component').then(m => m.StudentFormComponent)
      },
      {
        path: 'fees',
        loadComponent: () => import('./features/fees/fee-dashboard/fee-dashboard.component').then(m => m.FeeDashboardComponent)
      },
      {
        path: 'fees/collect',
        loadComponent: () => import('./features/fees/fee-collection/fee-collection.component').then(m => m.FeeCollectionComponent)
      },
      {
        path: 'fees/history',
        loadComponent: () => import('./features/fees/fee-history/fee-history.component').then(m => m.FeeHistoryComponent)
      },
      {
        path: 'batches',
        loadComponent: () => import('./features/batches/batch-list/batch-list.component').then(m => m.BatchListComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
