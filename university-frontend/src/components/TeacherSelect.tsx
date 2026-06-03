import type { Teacher } from '../types';

interface TeacherSelectProps {
  teachers: Teacher[];
  value: string | null;
  onChange: (teacherId: string | null) => void;
  disabled?: boolean;
}

export function TeacherSelect({
  teachers,
  value,
  onChange,
  disabled = false,
}: TeacherSelectProps) {
  return (
    <select
      className="select-base min-w-40"
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value || null)}
      disabled={disabled}
      aria-label="Seleccionar docente"
    >
      <option value="">Sin asignar</option>
      {teachers.map((teacher) => (
        <option key={teacher.id} value={teacher.id}>
          {teacher.fullName}
        </option>
      ))}
    </select>
  );
}
