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
  updateTeacher: (courseId: string, teacherId: string | null, user?: string) => Promise<void>;
  updateClassroom: (courseId: string, classroom: string, user?: string) => Promise<void>;
  updateStatus: (
    courseId: string,
    status: CourseStatusOption['value'],
    user?: string
  ) => Promise<void>;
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
        ? courses.find((course) => course.id === selectedCourse.id) ?? null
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

  updateTeacher: async (courseId, teacherId, user) => {
    const updatedCourse = await courseService.updateTeacher(courseId, teacherId, user);
    const changeHistory = await courseService.getHistory();

    set((state) => ({
      changeHistory,
      courses: state.courses.map((course) =>
        course.id === courseId ? updatedCourse : course
      ),
      selectedCourse:
        state.selectedCourse?.id === courseId
          ? updatedCourse
          : state.selectedCourse,
    }));
  },

  updateClassroom: async (courseId, classroom, user) => {
    const updatedCourse = await courseService.updateClassroom(courseId, classroom, user);
    const changeHistory = await courseService.getHistory();

    set((state) => ({
      changeHistory,
      courses: state.courses.map((course) =>
        course.id === courseId ? updatedCourse : course
      ),
      selectedCourse:
        state.selectedCourse?.id === courseId
          ? updatedCourse
          : state.selectedCourse,
    }));
  },

  updateStatus: async (courseId, status, user) => {
    const updatedCourse = await courseService.updateStatus(courseId, status, user);
    const changeHistory = await courseService.getHistory();

    set((state) => ({
      changeHistory,
      courses: state.courses.map((course) =>
        course.id === courseId ? updatedCourse : course
      ),
      selectedCourse:
        state.selectedCourse?.id === courseId
          ? updatedCourse
          : state.selectedCourse,
    }));
  },

  setSelectedCourse: (course) => {
    set({ selectedCourse: course });
  },
}));
