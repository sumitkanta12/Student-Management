import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Student, EnrollStudentRequest, UpdateStudentRequest } from '../../core/models/student.model';

@Injectable({ providedIn: 'root' })
export class StudentsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/students`;

  getAll() { return this.http.get<Student[]>(this.base); }
  getById(id: string) { return this.http.get<Student>(`${this.base}/${id}`); }
  enroll(data: EnrollStudentRequest) { return this.http.post<{id: string}>(this.base, data); }
  update(id: string, data: UpdateStudentRequest) { return this.http.put(`${this.base}/${id}`, data); }
  delete(id: string) { return this.http.delete(`${this.base}/${id}`); }
}
