import { ArrowRight, ExternalLink } from 'lucide-react';
import { APPLY_PORTAL_LINKS } from '../data/listings';
import type { GroundingSourceLink } from '../hooks/useDailyBulletin';
import type { AdPackageId } from './AdvertiseSection';

interface BulletinFooterProps {
  nextAutoUpdateLabel: string;
  groundingSources: GroundingSourceLink[];
  onOpenOrderModal: (brand: 'pizza' | 'hamburger') => void;
  onOpenAdvertiseModal: (pkg: AdPackageId) => void;
}

export function BulletinFooter({
  nextAutoUpdateLabel,
  groundingSources,
  onOpenOrderModal,
  onOpenAdvertiseModal,
}: BulletinFooterProps) {
  return (
    <footer
      id="basvuru-linkleri"
      className="border-t border-slate-200 bg-[#F8FAFC]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        <div>
          <p className="font-mono text-xs font-medium text-[#EA580C]">
            Doğrudan Başvuru ve Bölge Portalları
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Hızlı Başvuru Bağlantıları
          </h2>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {APPLY_PORTAL_LINKS.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-[0_8px_24px_rgb(15,23,42,0.05)] transition-all duration-200 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#0F172A] group-hover:text-[#EA580C] transition-colors">
                      {link.title}
                    </span>
                    <ExternalLink
                      className="w-4 h-4 text-slate-400 group-hover:text-[#EA580C] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {link.subtitle}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] group-hover:text-[#EA580C]">
                  <span>Sayfaya Git</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <p className="font-mono text-xs font-semibold text-[#DC2626]">
              Sponsorlu · Pizza Time Törekent &amp; Hamburger Time
            </p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A]">
              5&apos;e 1 bedava! Sıcak pizza ve çift köfteli burger servisi.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Törekent ve Sincan OSB çevresine hızlı teslimat. İlk siparişe %5 indirim.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onOpenOrderModal('pizza')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer"
            >
              Pizza Siparişi Ver
            </button>
            <button
              type="button"
              onClick={() => onOpenOrderModal('hamburger')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap cursor-pointer"
            >
              Hamburger Söyle
            </button>
          </div>
        </div>

        {groundingSources.length > 0 && (
          <div className="pt-4 border-t border-slate-200">
            <p className="font-mono text-[11px] font-semibold text-slate-500 mb-2">
              Günlük Tarama Kaynakları
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              {groundingSources.map((src) => (
                <a
                  key={src.uri}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-700 hover:text-[#EA580C] hover:underline underline-offset-4"
                >
                  <span>{src.title}</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="pt-6 border-t border-slate-200 flex flex-col md:flex-row md:items-end justify-between gap-4 text-xs text-slate-500 leading-relaxed">
          <div className="max-w-3xl space-y-1">
            <p>
              Sincan OSB İş bölgesel iş ve sanayi bülteni. İlanlar Kariyer.net, İŞKUR, ASO 1. OSB ve İşin Olsun kaynaklarından derlenir; başvurmadan önce şartları kaynak platformdan teyit ediniz. Şoför ilanlarında SRC + psikoteknik genellikle zorunludur.
            </p>
            <p className="font-mono text-[11px] text-slate-400 tabular-nums">
              Günlük otomatik yenileme: Her gün 08:00 (TSİ) · Sonraki otomatik tarama: {nextAutoUpdateLabel}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAdvertiseModal('ust-vitrin')}
              className="text-xs font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors whitespace-nowrap cursor-pointer"
            >
              Reklam &amp; İş Birliği →
            </button>
            <span className="font-mono text-[11px] text-slate-400 whitespace-nowrap">
              Sincan OSB İş
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
