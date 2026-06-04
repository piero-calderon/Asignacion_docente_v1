import { mockClassrooms, mockCourses } from '../mocks/courses';
import { mockTeachers } from '../mocks/teachers';
import type { Course, CourseStatus, Teacher } from '../types';

let courses: Course[] = mockCourses.map((course) => ({ ...course }));

export interface CourseStatusOption {
  value: Extract<CourseStatus, 'active' | 'pending' | 'finished'>;
  label: 'Asignado' | 'Pendiente' | 'Inactivo';
}

export interface ChangeHistoryEntry {
  id: string;
  courseId: string;
  date: string;
  user: string;
  action: string;
}

// ← AÑADIDO: 'finished' como "Inactivo"
const courseStatusOptions: CourseStatusOption[] = [
  { value: 'active',    label: 'Asignado'  },
  { value: 'pending',   label: 'Pendiente' },
  { value: 'finished',  label: 'Inactivo'  },
];

const statusLabels: Record<CourseStatusOption['value'], CourseStatusOption['label']> = {
  active:   'Asignado',
  pending:  'Pendiente',
  finished: 'Inactivo',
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
    { id: `history-${Date.now()}`, courseId, date: formatToday(), user, action },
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
    return Promise.resolve(mockTeachers.map((t) => ({ ...t })));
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

  // ─── NUEVO: Crear curso ───────────────────────────────────────────
  async createCourse(data: Omit<Course, 'id' | 'schedules'>, user = 'Sistema'): Promise<Course> {
    // Validar código único
    const duplicate = courses.find(
      (c) => c.code.trim().toLowerCase() === data.code.trim().toLowerCase()
    );
    if (duplicate) {
      return Promise.reject(new Error(`El código "${data.code}" ya está en uso.`));
    }

    const newCourse: Course = {
      ...data,
      id: `course-${Date.now()}`,
      schedules: [],
    };
    courses = [newCourse, ...courses];
    addHistoryEntry(newCourse.id, user, `Creó el curso "${newCourse.name}"`);
    return Promise.resolve({ ...newCourse });
  },

  // ─── NUEVO: Editar curso ──────────────────────────────────────────
  async updateCourse(
    courseId: string,
    data: Partial<Pick<Course, 'name' | 'code' | 'credits' | 'classroom' | 'status' | 'teacherId'>>,
    user = 'Sistema'
  ): Promise<Course> {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return Promise.reject(new Error('Curso no encontrado.'));

    // Validar código único si cambió
    if (data.code && data.code !== course.code) {
      const dup = courses.find(
        (c) => c.id !== courseId && c.code.trim().toLowerCase() === data.code!.trim().toLowerCase()
      );
      if (dup) return Promise.reject(new Error(`El código "${data.code}" ya está en uso.`));
    }

    const updated: Course = { ...course, ...data };
    courses = courses.map((c) => (c.id === courseId ? updated : c));
    addHistoryEntry(courseId, user, `Editó el curso "${updated.name}"`);
    return Promise.resolve({ ...updated });
  },

  // ─── NUEVO: Eliminar (desactivar) curso ───────────────────────────
  async deleteCourse(courseId: string, user = 'Sistema'): Promise<void> {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return Promise.reject(new Error('Curso no encontrado.'));
    courses = courses.filter((c) => c.id !== courseId);
    addHistoryEntry(courseId, user, `Eliminó el curso "${course.name}"`);
    return Promise.resolve();
  },

  // ─── EXISTENTE + FIX: bloquea cambio repetido ────────────────────
  async updateTeacher(courseId: string, teacherId: string | null, user = 'Sistema'): Promise<Course> {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return Promise.reject(new Error('Curso no encontrado.'));

    // ← NUEVO: evita registrar si no cambió nada
    if (course.teacherId === teacherId) return Promise.resolve({ ...course });

    const updated: Course = { ...course, teacherId };
    courses = courses.map((c) => (c.id === courseId ? updated : c));
    const teacher = mockTeachers.find((t) => t.id === teacherId);
    addHistoryEntry(
      courseId, user,
      teacher ? `Cambió docente a ${teacher.fullName}` : 'Retiró el docente asignado'
    );
    return Promise.resolve({ ...updated });
  },

  async updateClassroom(courseId: string, classroom: string, user = 'Sistema'): Promise<Course> {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return Promise.reject(new Error('Curso no encontrado.'));

    // ← NUEVO: evita registrar si no cambió nada
    if (course.classroom === classroom) return Promise.resolve({ ...course });

    const updated: Course = {
      ...course,
      classroom,
      schedules: course.schedules.map((s) => ({ ...s, classroom })),
    };
    courses = courses.map((c) => (c.id === courseId ? updated : c));
    addHistoryEntry(courseId, user, `Cambió aula a ${classroom}`);
    return Promise.resolve({ ...updated });
  },

  async updateStatus(courseId: string, status: CourseStatusOption['value'], user = 'Sistema'): Promise<Course> {
    const course = courses.find((c) => c.id === courseId);
    if (!course) return Promise.reject(new Error('Curso no encontrado.'));

    // ← NUEVO: evita registrar si no cambió nada
    if (course.status === status) return Promise.resolve({ ...course });

    const oldLabel = statusLabels[course.status as CourseStatusOption['value']] ?? course.status;
    const updated: Course = { ...course, status };
    courses = courses.map((c) => (c.id === courseId ? updated : c));
    addHistoryEntry(courseId, user, `Cambió estado de ${oldLabel} a ${statusLabels[status]}`);
    return Promise.resolve({ ...updated });
  },
};