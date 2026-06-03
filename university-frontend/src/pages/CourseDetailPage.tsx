import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, ClipboardList, Info } from 'lucide-react';
import { ChangeHistory } from '../components/ChangeHistory';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { courseService } from '../services/courseService';
import { useCourseStore } from '../store/courseStore';
import type { Teacher } from '../types';

export function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    changeHistory,
    loadHistory,
    loadStatusOptions,
    selectedCourse,
    setSelectedCourse,
    statusOptions,
  } = useCourseStore();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDetail = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const [course, teacherList] = await Promise.all([
        courseService.getCourseById(id),
        courseService.getTeachers(),
        loadHistory(),
        loadStatusOptions(),
      ]);
      setSelectedCourse(course ?? null);
      setTeachers(teacherList);
      setIsLoading(false);
    };

    void loadDetail();
  }, [id, loadHistory, loadStatusOptions, setSelectedCourse]);

  const teacherName = useMemo(() => {
    if (!selectedCourse?.teacherId) {
      return 'Sin asignar';
    }

    return (
      teachers.find((teacher) => teacher.id === selectedCourse.teacherId)?.fullName ??
      'Docente no encontrado'
    );
  }, [selectedCourse, teachers]);

  const displayedDays = ['Lunes', 'Martes', 'Miércoles'];
  const statusName =
    statusOptions.find((status) => status.value === selectedCourse?.status)?.label ??
    (selectedCourse?.status === 'active' ? 'Asignado' : 'Pendiente');
  const courseHistory = changeHistory.filter((entry) => entry.courseId === selectedCourse?.id);

  if (isLoading) {
    return <LoadingSkeleton rows={4} />;
  }

  if (!selectedCourse) {
    return (
      <EmptyState
        title="Curso no encontrado"
        message="No existe un curso con el identificador solicitado."
      />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-primary-700"
      >
        <ArrowLeft size={18} />
        Volver al dashboard
      </Link>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Info size={20} className="text-primary-700" />
          <h2 className="text-lg font-semibold text-slate-950">Información General</h2>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary-700">{selectedCourse.code}</p>
            <h1 className="mt-1 text-2xl font-semibold text-slate-950">
              {selectedCourse.name}
            </h1>
          </div>
          <span
            className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-semibold ${
              selectedCourse.status === 'active'
                ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                : 'bg-amber-50 text-amber-700 ring-1 ring-amber-100'
            }`}
          >
            {statusName}
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Nombre</p>
            <p className="mt-2 text-sm font-medium text-slate-950">{selectedCourse.name}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Código</p>
            <p className="mt-2 text-sm font-medium text-slate-950">{selectedCourse.code}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Docente</p>
            <p className="mt-2 text-sm font-medium text-slate-950">{teacherName}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Aula</p>
            <p className="mt-2 text-sm font-medium text-slate-950">
              {selectedCourse.classroom}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Estado</p>
            <p className="mt-2 text-sm font-medium text-slate-950">
              {statusName}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={20} className="text-primary-700" />
          <h2 className="text-lg font-semibold text-slate-950">Horarios</h2>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {displayedDays.map((day) => {
            const schedule = selectedCourse.schedules.find((item) => item.day === day);

            return (
              <div key={day} className="rounded-lg border border-slate-200 p-4 transition hover:border-primary-200 hover:bg-primary-50/50">
                <p className="font-semibold text-slate-950">{day}</p>
                {schedule ? (
                  <>
                    <p className="mt-2 text-sm font-medium text-slate-700">
                      {schedule.startTime} - {schedule.endTime}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {schedule.classroom ?? selectedCourse.classroom}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">Sin horario asignado</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ClipboardList size={20} className="text-primary-700" />
            <h2 className="text-lg font-semibold text-slate-950">Observaciones</h2>
          </div>
          <p className="text-sm leading-6 text-slate-600">
            Curso priorizado para seguimiento académico del ciclo vigente. La asignación
            debe mantenerse actualizada para coordinar ambientes, horarios y disponibilidad
            docente antes de la publicación oficial.
          </p>
        </div>

        <ChangeHistory
          title="Último Cambio"
          entries={courseHistory.slice(0, 3)}
          emptyMessage="Este curso aún no tiene cambios registrados."
        />
      </section>
    </div>
  );
}
