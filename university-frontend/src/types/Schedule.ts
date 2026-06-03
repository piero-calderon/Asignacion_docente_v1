export type Weekday =
  | 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves'
  | 'Viernes' | 'Sábado' | 'Domingo';

export interface Schedule {
  id: string;
  day: Weekday;
  startTime: string; // 'HH:mm'
  endTime: string;   // 'HH:mm'
  classroom?: string;
}
