import { ArrowDownRight, ArrowRight, CloudSnow } from 'lucide-react';
import { ASSETS, type BulletinSnapshot, type JobGroup } from '../data/listings';
import { ResilientImage } from './ResilientImage';
import type { AdPackageId } from './AdvertiseSection';

interface BulletinHeroProps {
  snapshot: BulletinSnapshot;
  freshCount: number;
  activeGroupFilter: JobGroup | null;
  onQuickGroupSelect: (group: JobGroup) => void;
  onOpenAdvertiseModal: (pkg: AdPackageId) => void;
}

export function BulletinHero({
  snapshot,
  freshCount,
  activeGroupFilter,
  onQuickGroupSelect,
  onOpenAdvertiseModal,
}: BulletinHeroProps) {
  const summaryStats: {
    group: JobGroup;
    count: number;
    label: string;
    detail: string;
  }[] = [
    {
      group: 'vasifsiz',
      count: snapshot.vasifsizCount,
      label: 'Vasıfsız',
      detail: 'Deneyimsiz & üretim başlangıç',
    },
    {
      group: 'sofor',
      count: snapshot.soforCount,
      label: 'Şoför',
      detail: 'Servis, kamyon, TIR & kamu',
    },
    {
      group: 'usta',
      count: snapshot.ustaCount,
      label: 'Usta & Teknik',
      detail: 'CNC, kaynak, bakım & elektrik',
    },
    {
      group: 'beyaz-yaka',
      count: snapshot.beyazYakaCount,
      label: 'Beyaz Yaka',
      detail: 'Mühendis, İK & yönetim',
    },
  ];

  const handleScrollToJobs = () => {
    const el = document.getElementById('ilanlar');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="top"
      className="bg-white border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-14 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-7">
            <div>
              <p className="font-mono text-xs font-medium text-slate-500 tracking-wide">
                Ankara Sincan · ASO 1. OSB · Başkent OSB · Anadolu OSB · ASO-2
              </p>

              <h1 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.06] tracking-tight text-[#0F172A] text-balance">
                Sincan OSB&apos;de iş fırsatları ve{' '}
                <span className="text-[#EA580C]">günlük sanayi bülteni.</span>
              </h1>

              <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
                {snapshot.totalJobs} güncel iş ilanı
                {freshCount > 0 ? ` (${freshCount} bugün eklenen)` : ''}, ayrı
                Beyaz Yaka kadroları ve canlı bölge haberleri her gün saat
                08:00&apos;de otomatik güncellenir.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleScrollToJobs}
                className="min-h-[46px] px-6 py-2.5 rounded-xl inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
              >
                <span>İlanları Keşfet ({snapshot.totalJobs})</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenAdvertiseModal('ust-vitrin')}
                className="min-h-[46px] px-5 py-2.5 rounded-xl inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
              >
                <span>Reklam &amp; Sponsorluk</span>
                <ArrowRight className="w-4 h-4 text-slate-500" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[250px] lg:min-h-[300px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200/80">
            <ResilientImage
              src={ASSETS.heroIndustrial}
              alt="Sincan Organize Sanayi Bölgesi fabrikaları ve ana sanayi bulvarı görünümü"
              fallbackTitle="Sincan Organize Sanayi Bölgesi"
              loading="eager"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white flex items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-300 tracking-wide">
                  <CloudSnow className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                  <span>Sincan Anlık Hava</span>
                </div>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums">
                    {snapshot.temp}
                  </span>
                  <span className="text-base sm:text-lg font-bold tracking-tight text-orange-300">
                    {snapshot.weatherCondition}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-xs text-slate-300 tabular-nums">
                  {snapshot.weatherRange}
                </p>
              </div>
              <div className="text-right font-mono text-xs text-slate-200 tabular-nums border-l border-white/20 pl-4 space-y-1">
                <div>
                  <span className="text-slate-400">USD </span>
                  <span className="font-semibold">{snapshot.usdRate}</span>
                </div>
                <div>
                  <span className="text-slate-400">Gram </span>
                  <span className="font-semibold">{snapshot.goldGram}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {summaryStats.map((item) => {
            const isActive = activeGroupFilter === item.group;
            return (
              <button
                key={item.group}
                type="button"
                onClick={() => onQuickGroupSelect(item.group)}
                className={`group text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                  isActive
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-slate-50/80 text-[#0F172A] border-slate-200/90 hover:bg-white hover:border-slate-300 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums">
                    {item.count}
                  </span>
                  <ArrowDownRight
                    className={`w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5 ${
                      isActive ? 'text-orange-400' : 'text-slate-400 group-hover:text-[#EA580C]'
                    }`}
                    aria-hidden="true"
                  />
                </div>
                <div className="mt-1.5 text-base sm:text-lg font-bold tracking-tight whitespace-nowrap">
                  {item.label}
                </div>
                <div
                  className={`mt-0.5 text-xs leading-snug ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {item.detail}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
