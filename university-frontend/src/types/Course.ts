import type { Schedule } from './Schedule';

export type CourseStatus = 'active' | 'pending' | 'finished';

export interface Course {
  id: string;
  code: string;
  name: string;
  description?: string;
  credits: number;
  semester: number;
  classroom: string;
  status: CourseStatus;
  /** id del jefe académico que gestiona el curso */
  headId: string;
  /** id del docente asignado (null = pendiente de asignar) */
  teacherId: string | null;
  schedules: Schedule[];
}
