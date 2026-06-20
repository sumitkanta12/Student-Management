export interface Payment {
  id: string;
  paidAmount: number;
  paidDate: string;
  mode: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  amount: number;
  dueDate: string;
  status: 'Pending' | 'Paid' | 'Overdue';
  payments: Payment[];
}

export interface CollectFeeRequest {
  feeRecordId: string;
  paidAmount: number;
  mode: string;
}

export interface ApplyDiscountRequest {
  feeRecordId: string;
  discountAmount: number;
}
