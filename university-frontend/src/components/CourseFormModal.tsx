import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Course, Teacher } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Course, 'id' | 'schedules'>) => Promise<void>;
  teachers: Teacher[];
  classrooms: string[];
  /** Si se pasa, el modal está en modo Editar */
  initialData?: Course;
}

const EMPTY: Omit<Course, 'id' | 'schedules'> = {
  code: '',
  name: '',
  credits: 4,
  semester: 1,
  classroom: '',
  status: 'pending',
  headId: 'user-001',
  teacherId: null,
};

export function CourseFormModal({ open, onClose, onSubmit, teachers, classrooms, initialData }: Props) {
  const [form, setForm] = useState<Omit<Course, 'id' | 'schedules'>>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // Cargar datos si es edición
  useEffect(() => {
    if (open) {
      setForm(
        initialData
          ? {
              code:      initialData.code,
              name:      initialData.name,
              credits:   initialData.credits,
              semester:  initialData.semester,
              classroom: initialData.classroom,
              status:    initialData.status,
              headId:    initialData.headId,
              teacherId: initialData.teacherId,
            }
          : EMPTY
      );
      setErrors({});
    }
  }, [open, initialData]);

  if (!open) return null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.code.trim())            e.code      = 'El código es obligatorio.';
    if (!form.name.trim())            e.name      = 'El nombre es obligatorio.';
    if (!form.classroom)              e.classroom = 'El aula es obligatoria.';
    if (form.credits < 1 || form.credits > 10)
                                      e.credits   = 'Los créditos deben estar entre 1 y 10.';
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err: unknown) {
      setErrors({ global: err instanceof Error ? err.message : 'Error al guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const set = (field: keyof typeof form, value: unknown) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-950">
            {initialData ? 'Editar curso' : 'Nuevo curso'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-4 px-6 py-5">
          {errors.global && (
            <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{errors.global}</p>
          )}

          {/* Código */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Código <span className="text-red-500">*</span>
            </label>
            <input
              className="input-base"
              placeholder="INF-101"
              value={form.code}
              onChange={(e) => set('code', e.target.value)}
            />
            {errors.code && <p className="mt-1 text-xs text-red-500">{errors.code}</p>}
          </div>

          {/* Nombre */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Nombre <span className="text-red-500">*</span>
            </label>
            <input
              className="input-base"
              placeholder="Programación I"
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          {/* Créditos + Semestre */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Créditos <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={10}
                className="input-base"
                value={form.credits}
                onChange={(e) => set('credits', Number(e.target.value))}
              />
              {errors.credits && <p className="mt-1 text-xs text-red-500">{errors.credits}</p>}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Semestre</label>
              <input
                type="number"
                min={1}
                max={10}
                className="input-base"
                value={form.semester}
                onChange={(e) => set('semester', Number(e.target.value))}
              />
            </div>
          </div>

          {/* Aula */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Aula <span className="text-red-500">*</span>
            </label>
            <select
              className="select-base"
              value={form.classroom}
              onChange={(e) => set('classroom', e.target.value)}
            >
              <option value="">Seleccionar aula</option>
              {classrooms.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.classroom && <p className="mt-1 text-xs text-red-500">{errors.classroom}</p>}
          </div>

          {/* Docente */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Docente</label>
            <select
              className="select-base"
              value={form.teacherId ?? ''}
              onChange={(e) => set('teacherId', e.target.value || null)}
            >
              <option value="">Sin docente</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>{t.fullName}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-4">
          <button type="button" onClick={onClose} className="btn-secondary px-4 py-2 text-sm">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="btn-primary px-4 py-2 text-sm disabled:opacity-60"
          >
            {saving ? 'Guardando...' : initialData ? 'Guardar cambios' : 'Crear curso'}
          </button>
        </div>
      </div>
    </div>
  );
}