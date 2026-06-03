import { mockReportFilters } from '../mocks/reports';
import type { ReportData, ReportFilters, ReportSummary } from '../types';
import { courseService } from './courseService';

export const reportService = {
  async getSummary(): Promise<ReportSummary> {
    const courses = await courseService.getCourses();
    const teachers = await courseService.getTeachers();

    return Promise.resolve({
      totalCourses: courses.length,
      assignedCourses: courses.filter((course) => course.status === 'active').length,
      pendingCourses: courses.filter((course) => course.status === 'pending').length,
      totalTeachers: teachers.length,
    });
  },

  async getReportData(filters: ReportFilters = mockReportFilters): Promise<ReportData> {
    const courses = await courseService.getCourses();
    const normalizedSearch = filters.search?.trim().toLowerCase() ?? '';
    const filteredCourses = courses.filter((course) => {
      const matchesSemester = filters.semester
        ? course.semester === filters.semester
        : true;
      const matchesSearch = normalizedSearch
        ? `${course.code} ${course.name}`.toLowerCase().includes(normalizedSearch)
        : true;

      return matchesSemester && matchesSearch;
    });
    const assigned = filteredCourses.filter((course) => course.status === 'active');
    const pending = filteredCourses.filter((course) => course.status === 'pending');
    const summary = await this.getSummary();

    if (filters.status === 'assigned') {
      return Promise.resolve({ summary, assigned, pending: [] });
    }

    if (filters.status === 'pending') {
      return Promise.resolve({ summary, assigned: [], pending });
    }

    return Promise.resolve({ summary, assigned, pending });
  },
};
