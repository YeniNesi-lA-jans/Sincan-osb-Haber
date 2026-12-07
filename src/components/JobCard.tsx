import { memo } from 'react';
import { Bookmark, ChevronRight } from 'lucide-react';
import type { JobListing } from '../data/listings';

interface JobCardProps {
  job: JobListing;
  isSaved: boolean;
  onToggleSave: (jobId: string) => void;
  onOpenDetail: (job: JobListing) => void;
}

export const JobCard = memo(function JobCard({
  job,
  isSaved,
  onToggleSave,
  onOpenDetail,
}: JobCardProps) {
  return (
    <article className="job-card-perf group rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-[0_8px_28px_rgb(15,23,42,0.06)] transition-all duration-200 flex flex-col justify-between overflow-hidden">
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono tabular-nums pt-0.5">
            <span className="font-semibold text-slate-400">{job.number}</span>
            {job.isDailyFresh && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-sans font-semibold text-[#DC2626]">
                  Bugün eklendi
                </span>
              </>
            )}
            {job.deneyimYok && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-sans font-semibold text-[#EA580C]">
                  Deneyim Yok
                </span>
              </>
            )}
            {job.isDriver && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="font-sans font-semibold text-[#0F172A]">
                  Şoför
                </span>
              </>
            )}
            {!job.deneyimYok && !job.isDriver && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span
                  className={`font-sans ${
                    job.collar === 'beyaz'
                      ? 'font-semibold text-[#1D4ED8]'
                      : 'font-medium text-slate-500'
                  }`}
                >
                  {job.collar === 'beyaz'
                    ? 'Beyaz Yaka'
                    : job.group === 'usta'
                      ? 'Usta & Teknik'
                      : 'Üretim'}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(job.id);
            }}
            aria-label={
              isSaved
                ? `${job.title} ilanını kaydedilenlerden çıkar`
                : `${job.title} ilanını kaydet`
            }
            aria-pressed={isSaved}
            className={`min-w-[44px] min-h-[44px] -mt-2.5 -mr-2.5 rounded-xl flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
              isSaved
                ? 'text-[#EA580C]'
                : 'text-slate-300 hover:text-[#0F172A]'
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(job)}
          className="mt-2 text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
        >
          <h3 className="text-lg font-bold leading-snug tracking-tight text-[#0F172A] group-hover:text-[#EA580C] transition-colors">
            {job.title}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-slate-500">
            {job.company}
          </p>

          <p className="mt-2.5 text-sm text-slate-600 leading-relaxed line-clamp-2">
            {job.summary}
          </p>
        </button>
      </div>

      <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 min-w-0">
          <span className="font-semibold text-slate-800">{job.location}</span>
          {job.highlight && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono font-semibold text-[#EA580C] tabular-nums">
                {job.highlight}
              </span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{job.source}</span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(job)}
          className="min-h-[36px] inline-flex items-center gap-0.5 pl-2 text-xs font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
        >
          <span>İncele</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
});
