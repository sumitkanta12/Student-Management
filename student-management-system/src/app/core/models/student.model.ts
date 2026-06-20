export interface Student {
  id: string;
  name: string;
  phone: string;
  email: string;
  batchId: string;
  batchName: string;
  courseName: string;
  enrollDate: string;
  isActive: boolean;
}

export interface EnrollStudentRequest {
  name: string;
  phone: string;
  email: string;
  batchId: string;
  enrollDate: string;
}

export interface UpdateStudentRequest {
  name: string;
  phone: string;
  email: string;
  batchId: string;
  isActive: boolean;
}
