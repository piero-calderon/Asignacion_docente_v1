import type { Course } from './Course';

export interface ReportSummary {
  totalCourses: number;
  assignedCourses: number;
  pendingCourses: number;
  totalTeachers: number;
}

export interface ReportData {
  summary: ReportSummary;
  assigned: Course[];
  pending: Course[];
}

export interface ReportFilters {
  status?: 'all' | 'assigned' | 'pending';
  semester?: number;
  search?: string;
}
