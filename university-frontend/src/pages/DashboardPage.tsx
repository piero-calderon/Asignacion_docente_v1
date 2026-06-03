import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Building2, CheckCircle2, Clock, Search, UserPlus } from 'lucide-react';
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
import { CourseTable } from '../components/CourseTable';
import { EmptyState } from '../components/EmptyState';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { StatsCard } from '../components/StatsCard';
import { courseService } from '../services/courseService';
import { useAuthStore } from '../store/authStore';
import { useCourseStore } from '../store/courseStore';
import type { Teacher } from '../types';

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
  } = useCourseStore();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classrooms, setClassrooms] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AssignmentFilter>('all');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [classroomFilter, setClassroomFilter] = useState('all');
  const [toast, setToast] = useState('');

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

    return {
      total: courses.length,
      assigned,
      pending,
      usedClassrooms,
    };
  }, [courses]);

  const chartData = useMemo(
    () => [
      { name: 'Asignados', value: stats.assigned, fill: '#059669' },
      { name: 'Pendientes', value: stats.pending, fill: '#d97706' },
    ],
    [stats.assigned, stats.pending]
  );

  const filteredCourses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return courses.filter((course) => {
      const matchesSearch = normalizedSearch
        ? course.name.toLowerCase().includes(normalizedSearch)
        : true;
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'assigned' && course.status === 'active') ||
        (statusFilter === 'pending' && course.status === 'pending');
      const matchesTeacher =
        teacherFilter === 'all' ? true : course.teacherId === teacherFilter;
      const matchesClassroom =
        classroomFilter === 'all' ? true : course.classroom === classroomFilter;

      return matchesSearch && matchesStatus && matchesTeacher && matchesClassroom;
    });
  }, [classroomFilter, courses, search, statusFilter, teacherFilter]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const actorName = user?.username
    ? user.username.charAt(0).toUpperCase() + user.username.slice(1)
    : 'Sistema';

  const handleTeacherChange = async (courseId: string, teacherId: string | null) => {
    await updateTeacher(courseId, teacherId, actorName);
    const teacherName = teachers.find((teacher) => teacher.id === teacherId)?.fullName;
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
    const statusName =
      statusOptions.find((option) => option.value === status)?.label ?? 'Estado actualizado';
    showToast(`Estado actualizado: ${statusName}`);
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="fixed right-4 top-20 z-50 animate-slide-in rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm font-medium text-emerald-700 shadow-lg">
          {toast}
        </div>
      ) : null}

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-medium text-primary-700">Bienvenido</p>
        <h1 className="text-2xl font-semibold text-slate-950">{user?.fullName ?? 'Usuario'}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Supervisa asignaciones docentes, aulas y estado operativo de cursos.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatsCard
          title="Total Cursos"
          value={stats.total}
          helper="Oferta académica activa"
          icon={<BookOpen size={22} />}
        />
        <StatsCard
          title="Cursos Asignados"
          value={stats.assigned}
          helper="Con docente responsable"
          icon={<CheckCircle2 size={22} />}
          tone="green"
        />
        <StatsCard
          title="Cursos Pendientes"
          value={stats.pending}
          helper="Requieren asignación"
          icon={<Clock size={22} />}
          tone="amber"
        />
        <StatsCard
          title="Cursos por Asignar"
          value={stats.pending}
          helper="Estado pendiente"
          icon={<UserPlus size={22} />}
          tone="amber"
        />
        <StatsCard
          title="Aulas Utilizadas"
          value={stats.usedClassrooms}
          helper="Ambientes seleccionados"
          icon={<Building2 size={22} />}
          tone="ink"
        />
      </div>

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Distribución por estado</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={4}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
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
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Cursos asignables</h2>
            <p className="text-sm text-slate-500">Gestiona el docente responsable por curso.</p>
          </div>
        </div>

        <div className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <label className="relative">
            <span className="sr-only">Buscar curso</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              className="input-base pl-10"
              placeholder="Buscar por nombre de curso"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select
            className="select-base"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as AssignmentFilter)}
            aria-label="Filtrar por estado"
          >
            <option value="all">Todos</option>
            <option value="assigned">Asignados</option>
            <option value="pending">Pendientes</option>
          </select>
          <select
            className="select-base"
            value={teacherFilter}
            onChange={(event) => setTeacherFilter(event.target.value)}
            aria-label="Filtrar por docente"
          >
            <option value="all">Todos los docentes</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.fullName}
              </option>
            ))}
          </select>
          <select
            className="select-base"
            value={classroomFilter}
            onChange={(event) => setClassroomFilter(event.target.value)}
            aria-label="Filtrar por aula"
          >
            <option value="all">Todas las aulas</option>
            {classrooms.map((classroom) => (
              <option key={classroom} value={classroom}>
                {classroom}
              </option>
            ))}
          </select>
        </div>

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
          />
        )}
      </section>

      <ChangeHistory entries={changeHistory.slice(0, 5)} />
    </div>
  );
}
