import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { FeeRecord, CollectFeeRequest, ApplyDiscountRequest } from '../../core/models/fee.model';

@Injectable({ providedIn: 'root' })
export class FeesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/fees`;

  getHistory(studentId?: string) {
    let params = new HttpParams();
    if (studentId) params = params.set('studentId', studentId);
    return this.http.get<FeeRecord[]>(this.base, { params });
  }

  collectFee(data: CollectFeeRequest) { return this.http.post<{id: string}>(`${this.base}/collect`, data); }
  applyDiscount(data: ApplyDiscountRequest) { return this.http.post(`${this.base}/discount`, data); }
}
