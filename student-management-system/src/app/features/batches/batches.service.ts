import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Batch, Course, CreateBatchRequest } from '../../core/models/batch.model';

@Injectable({ providedIn: 'root' })
export class BatchesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/batches`;
  private readonly coursesBase = `${environment.apiUrl}/courses`;

  getAll() { return this.http.get<Batch[]>(this.base); }
  getCourses() { return this.http.get<Course[]>(this.coursesBase); }
  create(data: CreateBatchRequest) { return this.http.post<{id: string}>(this.base, data); }
  update(id: string, data: CreateBatchRequest) { return this.http.put(`${this.base}/${id}`, data); }
  delete(id: string) { return this.http.delete(`${this.base}/${id}`); }
}
