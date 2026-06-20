export interface Batch {
  id: string;
  name: string;
  courseId: string;
  courseName: string;
  startDate: string;
  startTime: string;
  teacherName: string;
  studentCount: number;
}

export interface Course {
  id: string;
  name: string;
  durationMonths: number;
  totalFee: number;
}

export interface CreateBatchRequest {
  name: string;
  courseId: string;
  startDate: string;
  startTime: string;
  teacherName: string;
}
