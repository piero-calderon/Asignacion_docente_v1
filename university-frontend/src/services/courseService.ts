import { mockClassrooms, mockCourses } from '../mocks/courses';
import { mockTeachers } from '../mocks/teachers';
import type { Course, CourseStatus, Teacher } from '../types';

let courses: Course[] = mockCourses.map((course) => ({ ...course }));

export interface CourseStatusOption {
  value: Extract<CourseStatus, 'active' | 'pending'>;
  label: 'Asignado' | 'Pendiente';
}

export interface ChangeHistoryEntry {
  id: string;
  courseId: string;
  date: string;
  user: string;
  action: string;
}

const courseStatusOptions: CourseStatusOption[] = [
  { value: 'active', label: 'Asignado' },
  { value: 'pending', label: 'Pendiente' },
];

const statusLabels: Record<CourseStatusOption['value'], CourseStatusOption['label']> = {
  active: 'Asignado',
  pending: 'Pendiente',
};

let history: ChangeHistoryEntry[] = [
  {
    id: 'history-001',
    courseId: 'course-001',
    date: '15/06/2026',
    user: 'Amache',
    action: 'Asignó docente Nampa',
  },
];

const formatToday = () =>
  new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date());

const addHistoryEntry = (courseId: string, user: string, action: string) => {
  history = [
    {
      id: `history-${Date.now()}`,
      courseId,
      date: formatToday(),
      user,
      action,
    },
    ...history,
  ];
};

export const courseService = {
  async getCourses(): Promise<Course[]> {
    return Promise.resolve(courses.map((course) => ({ ...course })));
  },

  async getCourseById(id: string): Promise<Course | undefined> {
    const course = courses.find((item) => item.id === id);
    return Promise.resolve(course ? { ...course } : undefined);
  },

  async getTeachers(): Promise<Teacher[]> {
    return Promise.resolve(mockTeachers.map((teacher) => ({ ...teacher })));
  },

  async getClassrooms(): Promise<string[]> {
    return Promise.resolve([...mockClassrooms]);
  },

  async getCourseStatuses(): Promise<CourseStatusOption[]> {
    return Promise.resolve([...courseStatusOptions]);
  },

  async getHistory(): Promise<ChangeHistoryEntry[]> {
    return Promise.resolve(history.map((entry) => ({ ...entry })));
  },

  async updateTeacher(
    courseId: string,
    teacherId: string | null,
    user = 'Sistema'
  ): Promise<Course> {
    const course = courses.find((item) => item.id === courseId);

    if (!course) {
      return Promise.reject(new Error('Curso no encontrado.'));
    }

    const updatedCourse: Course = {
      ...course,
      teacherId,
    };

    courses = courses.map((item) => (item.id === courseId ? updatedCourse : item));
    const teacher = mockTeachers.find((item) => item.id === teacherId);
    addHistoryEntry(
      courseId,
      user,
      teacher ? `Cambió docente a ${teacher.fullName}` : 'Retiró el docente asignado'
    );

    return Promise.resolve({ ...updatedCourse });
  },

  async updateClassroom(
    courseId: string,
    classroom: string,
    user = 'Sistema'
  ): Promise<Course> {
    const course = courses.find((item) => item.id === courseId);

    if (!course) {
      return Promise.reject(new Error('Curso no encontrado.'));
    }

    const updatedCourse: Course = {
      ...course,
      classroom,
      schedules: course.schedules.map((schedule) => ({
        ...schedule,
        classroom,
      })),
    };

    courses = courses.map((item) => (item.id === courseId ? updatedCourse : item));
    addHistoryEntry(courseId, user, `Cambió aula a ${classroom}`);

    return Promise.resolve({ ...updatedCourse });
  },

  async updateStatus(
    courseId: string,
    status: CourseStatusOption['value'],
    user = 'Sistema'
  ): Promise<Course> {
    const course = courses.find((item) => item.id === courseId);

    if (!course) {
      return Promise.reject(new Error('Curso no encontrado.'));
    }

    const oldStatus = course.status === 'active' ? 'active' : 'pending';
    const updatedCourse: Course = {
      ...course,
      status,
    };

    courses = courses.map((item) => (item.id === courseId ? updatedCourse : item));
    addHistoryEntry(
      courseId,
      user,
      `Cambió estado de ${statusLabels[oldStatus]} a ${statusLabels[status]}`
    );

    return Promise.resolve({ ...updatedCourse });
  },
};
