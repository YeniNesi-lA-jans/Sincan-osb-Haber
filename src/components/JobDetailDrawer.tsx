import { useEffect } from 'react';
import {
  AlertTriangle,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  X,
} from 'lucide-react';
import type { JobListing } from '../data/listings';

interface JobDetailDrawerProps {
  job: JobListing | null;
  isSaved: boolean;
  onClose: () => void;
  onToggleSave: (jobId: string) => void;
  onCopySummary: (job: JobListing) => void;
}

export function JobDetailDrawer({
  job,
  isSaved,
  onClose,
  onToggleSave,
  onCopySummary,
}: JobDetailDrawerProps) {
  useEffect(() => {
    if (!job) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [job, onClose]);

  if (!job) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-drawer-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-lg bg-[#F8FAFC] h-full border-l border-slate-200 flex flex-col shadow-2xl">
        <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-500 tabular-nums">
            <span className="font-semibold text-[#0F172A]">
              İlan #{job.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{job.source}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="min-w-[40px] min-h-[40px] -mr-2 rounded-xl flex items-center justify-center text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-5">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold mb-2">
              {job.deneyimYok && (
                <span className="text-[#EA580C]">Deneyim Şartı Yok</span>
              )}
              {job.isDriver && (
                <span className="text-[#0F172A]">Şoför / Sürücü İlanı</span>
              )}
              {!job.deneyimYok && !job.isDriver && (
                <span
                  className={
                    job.collar === 'beyaz'
                      ? 'text-[#1D4ED8]'
                      : 'text-slate-500'
                  }
                >
                  {job.collar === 'beyaz'
                    ? 'Beyaz Yaka · Ofis & Mühendislik'
                    : job.group === 'usta'
                      ? 'Usta & Teknik Kadro'
                      : 'Üretim & Operasyon'}
                </span>
              )}
              {job.highlight && (
                <>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="font-mono text-[#EA580C] tabular-nums">
                    {job.highlight}
                  </span>
                </>
              )}
            </div>

            <h2
              id="job-drawer-title"
              className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight"
            >
              {job.title}
            </h2>
            <p className="mt-1 text-base font-semibold text-slate-500">
              {job.company}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3.5">
            <h3 className="font-mono text-[11px] font-semibold text-slate-400">
              İlan Özeti
            </h3>
            <p className="text-sm sm:text-base text-[#0F172A] leading-relaxed">
              {job.summary}
            </p>
            <div className="pt-3.5 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-400">Bölge / OSB</div>
                <div className="mt-1 font-semibold text-[#0F172A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                  <span>{job.location}</span>
                </div>
              </div>
              <div>
                <div className="text-slate-400">Kaynak Platform</div>
                <div className="mt-1 font-semibold text-[#0F172A]">
                  {job.source}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5">
            <h3 className="font-mono text-[11px] font-semibold text-slate-400 mb-3">
              Başvuru Öncesi Kontrol Listesi
            </h3>
            <ul className="space-y-2.5">
              {job.requirements.map((req) => (
                <li
                  key={req}
                  className="flex items-start gap-2.5 text-sm text-slate-800"
                >
                  <Check
                    className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          {job.isDriver && (
            <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 flex items-start gap-3">
              <AlertTriangle
                className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs sm:text-sm text-orange-950 leading-relaxed">
                <strong className="font-semibold block text-[#0F172A] mb-0.5">
                  Şoför İlanları Hatırlatması
                </strong>
                Sincan OSB ve çevresindeki şoför ilanlarında SRC (2 veya 4) ve
                geçerli Psikoteknik belgeleri genellikle zorunlu tutulmaktadır.
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500 leading-relaxed">
            Bu ilan bülten kapsamında özetlenmiştir. Başvuru yapmadan önce
            güncel kontenjan ve şartları {job.source} üzerinden teyit ediniz.
          </p>
        </div>

        <div className="p-5 bg-white border-t border-slate-200 space-y-2.5">
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 px-4 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA580C] transition-colors"
          >
            <span>{job.source} Üzerinden Başvur</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onToggleSave(job.id)}
              className={`h-10 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-orange-50 text-[#EA580C] border-orange-300'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isSaved ? 'Kaydedildi' : 'Kaydet'}</span>
            </button>

            <button
              type="button"
              onClick={() => onCopySummary(job)}
              className="h-10 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold bg-white text-[#0F172A] border border-slate-200 hover:border-slate-400 transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Özet Kopyala</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
