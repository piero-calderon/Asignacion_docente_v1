import { Eye, Trash2 } from 'lucide-react';
import type { CourseStatusOption } from '../services/courseService';
import type { Course, Teacher } from '../types';
import { TeacherSelect } from './TeacherSelect';

interface CourseTableProps {
  courses: Course[];
  teachers: Teacher[];
  classrooms?: string[];
  statusOptions?: CourseStatusOption[];
  onTeacherChange?: (courseId: string, teacherId: string | null) => void;
  onClassroomChange?: (courseId: string, classroom: string) => void;
  onStatusChange?: (courseId: string, status: CourseStatusOption['value']) => void;
  onViewDetail?: (courseId: string) => void;
  onDownloadReport?: (teacherId: string | null) => void;
  onDelete?: (courseId: string) => void;
  readOnly?: boolean;
  showReportAction?: boolean;
  emptyMessage?: string;
}

export function CourseTable({
  courses,
  teachers,
  classrooms = [],
  statusOptions = [],
  onTeacherChange,
  onClassroomChange,
  onStatusChange,
  onViewDetail,
  onDownloadReport,
  onDelete,
  readOnly = false,
  showReportAction = false,
  emptyMessage = 'No hay cursos para mostrar.',
}: CourseTableProps) {
  const teacherNames = new Map(teachers.map((teacher) => [teacher.id, teacher.fullName]));
  const statusNames = new Map(statusOptions.map((status) => [status.value, status.label]));
  const getStatusLabel = (course: Course) =>
    course.status === 'active'
      ? statusNames.get('active') ?? 'Asignado'
      : statusNames.get('pending') ?? 'Pendiente';

  if (courses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-primary-200 bg-white p-8 text-center text-sm text-slate-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-950 text-left text-xs font-semibold uppercase tracking-wide text-white">
            <tr>
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Curso</th>
              <th className="px-4 py-3">Docente</th>
              <th className="px-4 py-3">Aula</th>
              <th className="px-4 py-3 text-center">Créditos</th>
              <th className="px-4 py-3">Estado</th>
              {onViewDetail ? <th className="px-4 py-3 text-right">Acción</th> : null}
              {onDelete ? <th className="px-4 py-3 text-right">Eliminar</th> : null}
              {showReportAction ? <th className="px-4 py-3 text-right">Reporte</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((course) => (
              <tr key={course.id} className="transition hover:bg-primary-50/50">

                {/* CÓDIGO */}
                <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-slate-500">
                  {course.code}
                </td>

                {/* NOMBRE */}
                <td className="min-w-48 px-4 py-3">
                  <p className="font-semibold text-slate-950">{course.name}</p>
                </td>

                {/* DOCENTE */}
                <td className="min-w-48 px-4 py-3">
                  {readOnly ? (
                    <span className="text-slate-700">
                      {course.teacherId
                        ? teacherNames.get(course.teacherId) ?? 'Docente no encontrado'
                        : 'Sin asignar'}
                    </span>
                  ) : (
                    <TeacherSelect
                      teachers={teachers}
                      value={course.teacherId}
                      onChange={(teacherId) => onTeacherChange?.(course.id, teacherId)}
                    />
                  )}
                </td>

                {/* AULA */}
                <td className="min-w-36 whitespace-nowrap px-4 py-3 text-slate-700">
                  {readOnly ? (
                    <span>{course.classroom}</span>
                  ) : (
                    <select
                      className="select-base"
                      value={course.classroom}
                      onChange={(event) => onClassroomChange?.(course.id, event.target.value)}
                      aria-label={`Seleccionar aula de ${course.name}`}
                    >
                      {classrooms.map((classroom) => (
                        <option key={classroom} value={classroom}>
                          {classroom}
                        </option>
                      ))}
                    </select>
                  )}
                </td>

                {/* CRÉDITOS */}
                <td className="whitespace-nowrap px-4 py-3 text-center text-slate-700">
                  {course.credits}
                </td>

                {/* ESTADO */}
                <td className="whitespace-nowrap px-4 py-3">
                  {readOnly ? (
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
                        course.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-100'
                          : 'bg-amber-50 text-amber-700 ring-amber-100'
                      }`}
                    >
                      {getStatusLabel(course)}
                    </span>
                  ) : (
                    <select
                      className={`select-base min-w-32 font-medium ${
                        course.status === 'active'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                      value={course.status === 'active' ? 'active' : 'pending'}
                      onChange={(event) =>
                        onStatusChange?.(
                          course.id,
                          event.target.value as CourseStatusOption['value']
                        )
                      }
                      aria-label={`Seleccionar estado de ${course.name}`}
                    >
                      {statusOptions.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  )}
                </td>

                {/* VER DETALLE */}
                {onViewDetail ? (
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary-700"
                      onClick={() => onViewDetail(course.id)}
                      aria-label={`Ver detalle de ${course.name}`}
                      title="Ver detalle"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                ) : null}

                {/* ELIMINAR */}
                {onDelete ? (
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 text-red-500 transition hover:bg-red-50"
                      onClick={() => onDelete(course.id)}
                      aria-label={`Eliminar ${course.name}`}
                      title="Eliminar curso"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                ) : null}

                {/* REPORTE */}
                {showReportAction ? (
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      type="button"
                      className="btn-secondary inline-flex items-center justify-center gap-2 px-3 py-2 text-xs"
                      onClick={() => onDownloadReport?.(course.teacherId)}
                      disabled={!course.teacherId}
                    >
                      Descargar PDF
                    </button>
                  </td>
                ) : null}

              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}