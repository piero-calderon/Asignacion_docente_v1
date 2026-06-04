import { create } from 'zustand';
import {
  type ChangeHistoryEntry,
  type CourseStatusOption,
  courseService,
} from '../services/courseService';
import type { Course } from '../types';

interface CourseStore {
  courses: Course[];
  selectedCourse: Course | null;
  changeHistory: ChangeHistoryEntry[];
  statusOptions: CourseStatusOption[];
  isLoading: boolean;
  loadCourses: () => Promise<void>;
  loadHistory: () => Promise<void>;
  loadStatusOptions: () => Promise<void>;
  createCourse: (data: Omit<Course, 'id' | 'schedules'>, user?: string) => Promise<void>;
  updateCourse: (
    courseId: string,
    data: Partial<Pick<Course, 'name' | 'code' | 'credits' | 'classroom' | 'status' | 'teacherId'>>,
    user?: string
  ) => Promise<void>;
  deleteCourse: (courseId: string, user?: string) => Promise<void>;
  updateTeacher: (courseId: string, teacherId: string | null, user?: string) => Promise<void>;
  updateClassroom: (courseId: string, classroom: string, user?: string) => Promise<void>;
  updateStatus: (courseId: string, status: CourseStatusOption['value'], user?: string) => Promise<void>;
  setSelectedCourse: (course: Course | null) => void;
}

export const useCourseStore = create<CourseStore>((set, get) => ({
  courses: [],
  selectedCourse: null,
  changeHistory: [],
  statusOptions: [],
  isLoading: false,

  loadCourses: async () => {
    set({ isLoading: true });
    const [courses, statusOptions, changeHistory] = await Promise.all([
      courseService.getCourses(),
      courseService.getCourseStatuses(),
      courseService.getHistory(),
    ]);
    const selectedCourse = get().selectedCourse;
    set({
      courses,
      statusOptions,
      changeHistory,
      selectedCourse: selectedCourse
        ? courses.find((c) => c.id === selectedCourse.id) ?? null
        : null,
      isLoading: false,
    });
  },

  loadHistory: async () => {
    const changeHistory = await courseService.getHistory();
    set({ changeHistory });
  },

  loadStatusOptions: async () => {
    const statusOptions = await courseService.getCourseStatuses();
    set({ statusOptions });
  },

  // ─── NUEVO ───────────────────────────────────────────────────────
  createCourse: async (data, user) => {
    const newCourse = await courseService.createCourse(data, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({ courses: [newCourse, ...state.courses], changeHistory }));
  },

  updateCourse: async (courseId, data, user) => {
    const updated = await courseService.updateCourse(courseId, data, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({
      changeHistory,
      courses: state.courses.map((c) => (c.id === courseId ? updated : c)),
      selectedCourse: state.selectedCourse?.id === courseId ? updated : state.selectedCourse,
    }));
  },

  deleteCourse: async (courseId, user) => {
    await courseService.deleteCourse(courseId, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({
      changeHistory,
      courses: state.courses.filter((c) => c.id !== courseId),
      selectedCourse: state.selectedCourse?.id === courseId ? null : state.selectedCourse,
    }));
  },
  // ─────────────────────────────────────────────────────────────────

  updateTeacher: async (courseId, teacherId, user) => {
    const updated = await courseService.updateTeacher(courseId, teacherId, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({
      changeHistory,
      courses: state.courses.map((c) => (c.id === courseId ? updated : c)),
      selectedCourse: state.selectedCourse?.id === courseId ? updated : state.selectedCourse,
    }));
  },

  updateClassroom: async (courseId, classroom, user) => {
    const updated = await courseService.updateClassroom(courseId, classroom, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({
      changeHistory,
      courses: state.courses.map((c) => (c.id === courseId ? updated : c)),
      selectedCourse: state.selectedCourse?.id === courseId ? updated : state.selectedCourse,
    }));
  },

  updateStatus: async (courseId, status, user) => {
    const updated = await courseService.updateStatus(courseId, status, user);
    const changeHistory = await courseService.getHistory();
    set((state) => ({
      changeHistory,
      courses: state.courses.map((c) => (c.id === courseId ? updated : c)),
      selectedCourse: state.selectedCourse?.id === courseId ? updated : state.selectedCourse,
    }));
  },

  setSelectedCourse: (course) => set({ selectedCourse: course }),
}));