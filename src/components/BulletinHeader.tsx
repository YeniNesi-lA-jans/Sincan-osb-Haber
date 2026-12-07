import { ArrowRight, RefreshCw } from 'lucide-react';
import type { BulletinSnapshot } from '../data/listings';
import type { AdPackageId } from './AdvertiseSection';

interface BulletinHeaderProps {
  snapshot: BulletinSnapshot;
  savedCount: number;
  showSavedOnly: boolean;
  lastUpdatedLabel: string;
  autoScheduleLabel: string;
  isRefreshing: boolean;
  onManualRefresh: () => void;
  onSelectSaved: () => void;
  onResetToAll: () => void;
  onOpenOrderModal: (brand: 'pizza' | 'hamburger') => void;
  onOpenAdvertiseModal: (pkg: AdPackageId) => void;
}

export function BulletinHeader({
  snapshot,
  savedCount,
  showSavedOnly,
  lastUpdatedLabel,
  autoScheduleLabel,
  isRefreshing,
  onManualRefresh,
  onSelectSaved,
  onResetToAll,
  onOpenOrderModal,
  onOpenAdvertiseModal,
}: BulletinHeaderProps) {
  const handleNavToJobs = () => {
    onResetToAll();
    const el = document.getElementById('ilanlar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavToWhiteCollar = () => {
    onResetToAll();
    window.setTimeout(() => {
      const el = document.getElementById('beyaz-yaka');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  const handleNavToNews = () => {
    const el = document.getElementById('haberler');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavToSaved = () => {
    onSelectSaved();
    const el = document.getElementById('ilanlar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleNavToAdvertise = () => {
    const el = document.getElementById('reklam-ver');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white md:bg-white/95 md:backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
          >
            Sincan OSB İş
          </a>

          <nav
            aria-label="Ana gezinme"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={handleNavToJobs}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              İş İlanları
            </button>
            <button
              type="button"
              onClick={handleNavToWhiteCollar}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              Beyaz Yaka
            </button>
            <button
              type="button"
              onClick={handleNavToNews}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              Haberler
            </button>
            <button
              type="button"
              onClick={handleNavToSaved}
              className={`hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                showSavedOnly ? 'text-[#EA580C] font-semibold' : ''
              }`}
            >
              Kaydedilenler{savedCount > 0 ? ` (${savedCount})` : ''}
            </button>
            <button
              type="button"
              onClick={handleNavToAdvertise}
              className="hover:text-[#0F172A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              Medya Kiti
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onOpenAdvertiseModal('ust-vitrin')}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA580C] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              Reklam Ver
            </button>
          </div>
        </div>
      </header>

      <div className="bg-[#0F172A] text-slate-200 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-x-6 gap-y-1.5 font-mono text-[11px] sm:text-xs tabular-nums">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-semibold text-orange-400">
              {snapshot.totalJobs} Güncel İlan
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>
              {snapshot.city} {snapshot.temp} {snapshot.weatherCondition}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Dolar {snapshot.usdRate}</span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span>Gram {snapshot.goldGram}</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400">
            <span>
              Son güncelleme: <span className="text-slate-200">{lastUpdatedLabel}</span>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-600">·</span>
            <span className="hidden sm:inline">{autoScheduleLabel}</span>
            <button
              type="button"
              onClick={onManualRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-white hover:text-orange-400 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isRefreshing ? 'Yenileniyor' : 'Güncelle'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-slate-50 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 text-sm">
            <span className="font-mono text-[11px] font-semibold text-[#DC2626]">
              Sponsorlu
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-bold tracking-tight text-[#0F172A]">
              Pizza Time Törekent
            </span>
            <span className="text-slate-600">
              5&apos;e 1 bedava, kaşarı akan taş fırın pizza ve sıcak servis.
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onOpenOrderModal('pizza')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#DC2626] hover:text-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Sipariş Ver</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="text-slate-300 text-xs">|</span>
            <button
              type="button"
              onClick={() => onOpenAdvertiseModal('ust-vitrin')}
              className="text-xs font-medium text-slate-500 hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Burada reklam verin
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
