import { History } from 'lucide-react';
import type { ChangeHistoryEntry } from '../services/courseService';

interface ChangeHistoryProps {
  entries: ChangeHistoryEntry[];
  title?: string;
  emptyMessage?: string;
}

export function ChangeHistory({
  entries,
  title = 'Historial de Cambios',
  emptyMessage = 'Aún no hay cambios registrados.',
}: ChangeHistoryProps) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <History size={20} className="text-primary-700" />
        <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <article key={entry.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-slate-950">{entry.action}</p>
                <span className="text-xs font-medium text-primary-700">{entry.date}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">Usuario: {entry.user}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
