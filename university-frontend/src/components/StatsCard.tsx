import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: ReactNode;
  tone?: 'red' | 'ink' | 'green' | 'amber';
  helper?: string;
}

const toneClasses = {
  red: 'bg-primary-50 text-primary-700 ring-primary-100',
  ink: 'bg-slate-950 text-white ring-slate-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  amber: 'bg-amber-50 text-amber-700 ring-amber-100',
};

export function StatsCard({ title, value, icon, tone = 'red', helper }: StatsCardProps) {
  return (
    <article className="group rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-md">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
          {helper ? <p className="mt-1 text-xs text-slate-500">{helper}</p> : null}
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ring-1 transition group-hover:scale-105 ${toneClasses[tone]}`}>
          {icon}
        </div>
      </div>
    </article>
  );
}
