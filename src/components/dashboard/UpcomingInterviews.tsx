import { CalendarDays, Clock, MapPin, Video } from 'lucide-react';
import type { UpcomingInterview } from '../../data/dashboardMockData';
import { StatusBadge } from '../common/StatusBadge';

interface UpcomingInterviewsProps {
  interviews: UpcomingInterview[];
}

export function UpcomingInterviews({ interviews }: UpcomingInterviewsProps) {
  return (
    <section
      aria-label="Upcoming interviews"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden"
    >
      <div className="border-b border-slate-200/80 px-5 py-4">
        <h3 className="font-display text-base font-semibold text-slate-900">
          Upcoming Interviews
        </h3>
        <p className="text-xs text-slate-500">
          Your confirmed campus and virtual interview schedule.
        </p>
      </div>

      <ul className="divide-y divide-slate-100">
        {interviews.map((item) => (
          <li key={item.id} className="px-5 py-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{item.designation}</p>
                <p className="text-xs text-slate-500 truncate">{item.company}</p>
              </div>
              <StatusBadge status={item.status} />
            </div>

            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {item.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {item.time}
                </span>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                {item.mode === 'Online' ? (
                  <Video className="h-3.5 w-3.5 text-indigo-500 shrink-0" aria-hidden="true" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0" aria-hidden="true" />
                )}
                <span>{item.details}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
