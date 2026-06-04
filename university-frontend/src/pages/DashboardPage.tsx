import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Building2, CheckCircle2, Clock, Plus, Search, UserPlus, X } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChangeHistory } from '../components/ChangeHistory';
import { CourseFormModal } from '../components/CourseFormModal';
import { CourseTable } from '../components/CourseTable';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { StatsCard } from '../components/StatsCard';
import { courseService } from '../services/courseService';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import type { Course, Teacher } from '../types';

type AssignmentFilter = 'all' | 'assigned' | 'pending';

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const {
    courses,
    changeHistory,
    isLoading,
    loadCourses,
    statusOptions,
    updateTeacher,
    updateClassroom,
    updateStatus,
    createCourse,
    updateCourse,
    deleteCourse,
  } = useCourseStore();

  const [teachers, setTeachers]           = useState<Teacher[]>([]);
  const [classrooms, setClassrooms]       = useState<string[]>([]);
  const [search, setSearch]               = useState('');
  const [statusFilter, setStatusFilter]   = useState<AssignmentFilter>('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [classroomFilter, setClassroomFilter] = useState('all');
  const [creditFilter, setCreditFilter]   = useState('all');
  const [toast, setToast]                 = useState('');
  const [showModal, setShowModal]         = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Course | null>(null);

  useEffect(() => {
    void loadCourses();
    void Promise.all([
      courseService.getTeachers(),
      courseService.getClassrooms(),
    ]).then(([teacherList, classroomList]) => {
      setTeachers(teacherList);
      setClassrooms(classroomList);
    });
  }, [loadCourses]);

  const stats = useMemo(() => {
    const assigned = courses.filter((course) => course.status === 'active').length;
    const pending = courses.length - assigned;
    const usedClassrooms = new Set(courses.map((course) => course.classroom)).size;
    return { total: courses.length, assigned, pending, usedClassrooms };
  }, [courses]);

  const chartData = useMemo(
    () => [
      { name: 'Asignados', value: stats.assigned, fill: '#059669' },
      { name: 'Pendientes', value: stats.pending, fill: '#d97706' },
    ],
    [stats.assigned, stats.pending]
  );

  // ── Buscador mejorado: código, nombre, aula y docente ──────────────
  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();

    return courses.filter((course) => {
      const teacherName = teachers.find((t) => t.id === course.teacherId)?.fullName ?? '';
      const matchesSearch = q
        ? course.name.toLowerCase().includes(q) ||
          course.code.toLowerCase().includes(q) ||
          course.classroom.toLowerCase().includes(q) ||
          teacherName.toLowerCase().includes(q)
        : true;

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'assigned' && course.status === 'active') ||
        (statusFilter === 'pending'  && course.status === 'pending');

      // "Sin docente" como opción especial
      const matchesTeacher =
        teacherFilter === 'all'        ? true :
        teacherFilter === 'unassigned' ? course.teacherId === null :
                                         course.teacherId === teacherFilter;

      const matchesClassroom =
        classroomFilter === 'all' ? true : course.classroom === classroomFilter;

      const matchesCredits =
        creditFilter === 'all' ? true : course.credits === Number(creditFilter);

      return matchesSearch && matchesStatus && matchesTeacher && matchesClassroom && matchesCredits;
    });
  }, [classroomFilter, creditFilter, courses, search, statusFilter, teacherFilter, teachers]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const actorName = user?.username
    ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
    : 'Sistema';

  // ── Handlers existentes ────────────────────────────────────────────
  const handleTeacherChange = async (courseId: string, teacherId: string | null) => {
    await updateTeacher(courseId, teacherId, actorName);
    const teacherName = teachers.find((t) => t.id === teacherId)?.fullName;
    showToast(teacherName ? `Docente actualizado: ${teacherName}` : 'Docente retirado.');
  };

  const handleClassroomChange = async (courseId: string, classroom: string) => {
    await updateClassroom(courseId, classroom, actorName);
    showToast(`Aula actualizada: ${classroom}`);
  };

  const handleStatusChange = async (
    courseId: string,
    status: (typeof statusOptions)[number]['value']
  ) => {
    await updateStatus(courseId, status, actorName);
    const statusName = statusOptions.find((o) => o.value === status)?.label ?? 'Estado actualizado';
    showToast(`Estado actualizado: ${statusName}`);
  };

  // ── Handlers nuevos ────────────────────────────────────────────────
  const handleCreate = async (data: Omit<Course, 'id' | 'schedules'>) => {
    await createCourse(data, actorName);
    showToast('Curso creado correctamente.');
  };

  const handleEdit = async (data: Omit<Course, 'id' | 'schedules'>) => {
    if (!editingCourse) return;
    await updateCourse(editingCourse.id, data, actorName);
    showToast('Curso actualizado.');
    setEditingCourse(null);
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    await deleteCourse(confirmDelete.id, actorName);
    showToast(`Curso "${confirmDelete.name}" eliminado.`);
    setConfirmDelete(null);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setTeacherFilter('all');
    setClassroomFilter('all');
    setCreditFilter('all');
  };

  const hasActiveFilters =
    search !== '' ||
    statusFilter !== 'all' ||
    teacherFilter !== 'all' ||
    classroomFilter !== 'all' ||
    creditFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast ? (
        <div className="fixed right-4 top-20 z-50 animate-slide-in rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-700 shadow-lg">
          {toast}
        </div>
      ) : null}

      {/* Bienvenida */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-primary-700">Bienvenido</p>
        <h1 className="text-2xl font-semibold text-slate-950">{user?.fullName ?? 'Usuario'}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Supervisa asignaciones docentes, aulas y estado operativo de cursos.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatsCard title="Total Cursos"       value={stats.total}          helper="Oferta académica activa"    icon={<BookOpen size={22} />} />
        <StatsCard title="Cursos Asignados"   value={stats.assigned}       helper="Con docente responsable"   icon={<CheckCircle2 size={22} />} tone="green" />
        <StatsCard title="Cursos Pendientes"  value={stats.pending}        helper="Requieren asignación"      icon={<Clock size={22} />} tone="amber" />
        <StatsCard title="Cursos por Asignar" value={stats.pending}        helper="Estado pendiente"          icon={<UserPlus size={22} />} tone="amber" />
        <StatsCard title="Aulas Utilizadas"   value={stats.usedClassrooms} helper="Ambientes seleccionados"   icon={<Building2 size={22} />} tone="ink" />
      </div>

      {/* Gráficas */}
      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Distribución por estado</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={4}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Asignados vs Pendientes</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.fill} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Sección de cursos */}
      <section className="space-y-4">

        {/* Encabezado + botón Nuevo Curso */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Cursos asignables</h2>
            <p className="text-sm text-slate-500">Gestiona el docente responsable por curso.</p>
          </div>
          <button
            type="button"
            onClick={() => { setEditingCourse(null); setShowModal(true); }}
            className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Plus size={18} /> Nuevo Curso
          </button>
        </div>

        {/* Buscador + filtros */}
        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">

            {/* Buscador */}
            <label className="relative">
              <span className="sr-only">Buscar curso</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                className="input-base pl-10"
                placeholder="Código, nombre, docente o aula…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>

            {/* Estado */}
            <select className="select-base" value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AssignmentFilter)}
              aria-label="Filtrar por estado">
              <option value="all">Todos los estados</option>
              <option value="assigned">Asignados</option>
              <option value="pending">Pendientes</option>
            </select>

            {/* Docente + Sin docente */}
            <select className="select-base" value={teacherFilter}
              onChange={(e) => setTeacherFilter(e.target.value)}
              aria-label="Filtrar por docente">
              <option value="all">Todos los docentes</option>
              <option value="unassigned">Sin docente</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.fullName}</option>
              ))}
            </select>

            {/* Aula */}
            <select className="select-base" value={classroomFilter}
              onChange={(e) => setClassroomFilter(e.target.value)}
              aria-label="Filtrar por aula">
              <option value="all">Todas las aulas</option>
              {classrooms.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            {/* Créditos */}
            <select className="select-base" value={creditFilter}
              onChange={(e) => setCreditFilter(e.target.value)}
              aria-label="Filtrar por créditos">
              <option value="all">Todos los créditos</option>
              <option value="3">3 créditos</option>
              <option value="4">4 créditos</option>
              <option value="5">5 créditos</option>
            </select>
          </div>

          {/* Contador + Limpiar filtros */}
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>
              Mostrando <strong className="text-slate-950">{filteredCourses.length}</strong> de{' '}
              <strong className="text-slate-950">{courses.length}</strong> cursos
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={14} /> Limpiar filtros
              </button>
            )}
          </div>
        </div>

        {/* Tabla */}
        {isLoading ? (
          <LoadingSkeleton rows={5} />
        ) : filteredCourses.length === 0 ? (
          <EmptyState
            title="Sin resultados"
            message="No hay cursos que coincidan con los filtros seleccionados."
          />
        ) : (
          <CourseTable
            courses={filteredCourses}
            teachers={teachers}
            classrooms={classrooms}
            statusOptions={statusOptions}
            onTeacherChange={handleTeacherChange}
            onClassroomChange={handleClassroomChange}
            onStatusChange={handleStatusChange}
            onViewDetail={(courseId) => navigate(`/course/${courseId}`)}
            onDelete={(courseId) => {
              const course = courses.find((c) => c.id === courseId);
              if (course) setConfirmDelete(course);
            }}
          />
        )}
      </section>

      <ChangeHistory entries={changeHistory.slice(0, 5)} />

      {/* Modal Crear / Editar */}
      <CourseFormModal
        open={showModal || editingCourse !== null}
        onClose={() => { setShowModal(false); setEditingCourse(null); }}
        onSubmit={editingCourse ? handleEdit : handleCreate}
        teachers={teachers}
        classrooms={classrooms}
        initialData={editingCourse ?? undefined}
      />

      {/* Diálogo confirmar eliminar */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="text-base font-semibold text-slate-950">¿Eliminar curso?</h3>
            <p className="mt-2 text-sm text-slate-500">
              ¿Deseas eliminar el curso <strong>{confirmDelete.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="btn-secondary px-4 py-2 text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}