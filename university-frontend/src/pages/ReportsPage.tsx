import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, FileDown, FileSpreadsheet } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { CourseTable } from '../components/CourseTable';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { StatsCard } from '../components/StatsCard';
import type { CourseStatusOption } from '../services/courseService';
import { courseService } from '../services/courseService';
import { reportService } from '../services/reportService';
import { useAuthStore } from '../store/authStore';
import type { Course, ReportData, Teacher } from '../types';

export function ReportsPage() {
  const user = useAuthStore((state) => state.user);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [statusOptions, setStatusOptions] = useState<CourseStatusOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState('all');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const loadReports = async () => {
      setIsLoading(true);
      const [data, teacherList, statusList] = await Promise.all([
        reportService.getReportData(),
        courseService.getTeachers(),
        courseService.getCourseStatuses(),
      ]);
      setReportData(data);
      setTeachers(teacherList);
      setStatusOptions(statusList);
      setIsLoading(false);
    };

    void loadReports();
  }, []);

  const teacherName =
    selectedTeacher === 'all'
      ? 'Todos'
      : teachers.find((teacher) => teacher.id === selectedTeacher)?.fullName ?? 'Docente';

  const assignedByTeacher = useMemo(() => {
    if (!reportData) {
      return [];
    }

    return selectedTeacher === 'all'
      ? reportData.assigned
      : reportData.assigned.filter((course) => course.teacherId === selectedTeacher);
  }, [reportData, selectedTeacher]);

  const pendingByTeacher = useMemo(() => {
    if (!reportData) {
      return [];
    }

    return selectedTeacher === 'all' ? reportData.pending : [];
  }, [reportData, selectedTeacher]);

  const filteredSummary = useMemo(
    () => ({
      totalCourses: assignedByTeacher.length + pendingByTeacher.length,
      assignedCourses: assignedByTeacher.length,
      pendingCourses: pendingByTeacher.length,
    }),
    [assignedByTeacher.length, pendingByTeacher.length]
  );

  if (isLoading || !reportData) {
    return <LoadingSkeleton rows={6} />;
  }

  const reportRows = [...assignedByTeacher, ...pendingByTeacher];
  const generatedDate = new Date().toLocaleDateString('es-PE');
  const generatedBy = user?.fullName ?? user?.username ?? 'Usuario demo';
  const statusLabel = (course: Course) =>
    statusOptions.find((status) => status.value === course.status)?.label ??
    (course.status === 'active' ? 'Asignado' : 'Pendiente');
  const teacherLabel = (course: Course) =>
    teachers.find((teacher) => teacher.id === course.teacherId)?.fullName ?? 'Sin asignar';

  const notifyDownload = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2400);
  };

  const downloadGeneralPdf = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('REPORTE GENERAL DE CURSOS', 14, 18);
    doc.setFontSize(10);
    doc.text(`Fecha de generación: ${generatedDate}`, 14, 28);
    doc.text(`Usuario que genera el reporte: ${generatedBy}`, 14, 35);

    autoTable(doc, {
      startY: 45,
      head: [['Curso', 'Docente', 'Aula', 'Estado']],
      body: reportRows.map((course) => [
        course.name,
        teacherLabel(course),
        course.classroom,
        statusLabel(course),
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [206, 31, 72], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 60;
    doc.setFontSize(10);
    doc.text(`Total de cursos: ${filteredSummary.totalCourses}`, 14, finalY + 12);
    doc.text(`Cursos asignados: ${filteredSummary.assignedCourses}`, 14, finalY + 19);
    doc.text(`Cursos pendientes: ${filteredSummary.pendingCourses}`, 14, finalY + 26);
    doc.save('reporte-general-cursos.pdf');
    notifyDownload('PDF general generado correctamente.');
  };

  const downloadTeacherPdf = (teacherId: string | null) => {
    if (!teacherId || !reportData) {
      notifyDownload('No hay docente asignado para generar el reporte.');
      return;
    }

    const teacher = teachers.find((item) => item.id === teacherId);
    const teacherCourses = [...reportData.assigned, ...reportData.pending].filter(
      (course) => course.teacherId === teacherId
    );
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text('REPORTE DE DOCENTE', 14, 18);
    doc.setFontSize(10);
    doc.text(`Docente: ${teacher?.fullName ?? 'Docente'}`, 14, 28);
    doc.text(`Fecha: ${generatedDate}`, 14, 35);

    autoTable(doc, {
      startY: 45,
      head: [['Curso', 'Aula', 'Estado']],
      body: teacherCourses.map((course) => [
        course.name,
        course.classroom,
        statusLabel(course),
      ]),
      styles: { fontSize: 9, cellPadding: 3 },
      headStyles: { fillColor: [17, 17, 17], textColor: 255 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });

    doc.save(`reporte-docente-${teacher?.fullName ?? teacherId}.pdf`);
    notifyDownload(`PDF de ${teacher?.fullName ?? 'docente'} generado correctamente.`);
  };

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      reportRows.map((course) => ({
        Curso: course.name,
        Docente: teacherLabel(course),
        Aula: course.classroom,
        Estado: statusLabel(course),
      }))
    );
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Cursos');
    XLSX.writeFile(workbook, 'reporte-cursos.xlsx');
    notifyDownload('Excel generado correctamente.');
  };

  return (
    <div className="space-y-6">
      {toast ? (
        <div className="fixed right-4 top-20 z-50 animate-slide-in rounded-lg border border-primary-200 bg-white px-4 py-3 text-sm font-medium text-primary-700 shadow-lg">
          {toast}
        </div>
      ) : null}

      <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-950">Dashboard de Reportes</h1>
        <p className="mt-1 text-sm text-slate-500">
          Resumen profesional de asignación docente por curso y ambiente.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatsCard
          title="Total cursos"
          value={filteredSummary.totalCourses}
          icon={<BookOpen size={22} />}
        />
        <StatsCard
          title="Asignados"
          value={filteredSummary.assignedCourses}
          icon={<CheckCircle2 size={22} />}
          tone="green"
        />
        <StatsCard
          title="Pendientes"
          value={filteredSummary.pendingCourses}
          icon={<Clock size={22} />}
          tone="amber"
        />
      </div>

      <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-end md:justify-between">
        <div className="w-full md:max-w-xs">
          <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor="teacher-report">
            Reporte por docente
          </label>
          <select
            id="teacher-report"
            className="select-base"
            value={selectedTeacher}
            onChange={(event) => setSelectedTeacher(event.target.value)}
          >
            <option value="all">Todos</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            className="btn-secondary inline-flex items-center justify-center gap-2"
            onClick={downloadGeneralPdf}
          >
            <FileDown size={18} />
            Descargar PDF
          </button>
          <button
            type="button"
            className="btn-primary inline-flex items-center justify-center gap-2"
            onClick={downloadExcel}
          >
            <FileSpreadsheet size={18} />
            Descargar Excel
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Cursos asignados</h2>
        <CourseTable
          courses={assignedByTeacher}
          teachers={teachers}
          statusOptions={statusOptions}
          readOnly
          showReportAction
          onDownloadReport={downloadTeacherPdf}
          emptyMessage="No hay cursos asignados."
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-950">Cursos pendientes</h2>
        <CourseTable
          courses={pendingByTeacher}
          teachers={teachers}
          statusOptions={statusOptions}
          readOnly
          showReportAction
          onDownloadReport={downloadTeacherPdf}
          emptyMessage="No hay cursos pendientes."
        />
      </section>
    </div>
  );
}
