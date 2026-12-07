import { memo } from 'react';
import { ArrowRight } from 'lucide-react';
import { ASSETS, type SponsorPromo } from '../data/listings';
import { ResilientImage } from './ResilientImage';
import type { AdPackageId } from './AdvertiseSection';

interface SponsorBannerProps {
  promo: SponsorPromo;
  onOpenOrderModal: (brand: 'pizza' | 'hamburger') => void;
  onOpenAdvertiseModal?: (pkg: AdPackageId) => void;
}

export const SponsorBanner = memo(function SponsorBanner({
  promo,
  onOpenOrderModal,
  onOpenAdvertiseModal,
}: SponsorBannerProps) {
  const imageSrc =
    promo.brand === 'pizza' ? ASSETS.pizzaHero : ASSETS.hamburgerHero;
  const imageAlt =
    promo.brand === 'pizza'
      ? 'Pizza Time Törekent bol kaşarlı sıcak taş fırın pizza'
      : 'Hamburger Time çift köfteli bol soslu cheddar burger';

  if (promo.variant === 'compact') {
    return (
      <aside
        aria-label={promo.headline}
        className="job-card-perf col-span-full rounded-2xl bg-white border border-slate-200/90 px-5 sm:px-6 py-4 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_2px_14px_rgb(15,23,42,0.03)]"
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 text-xs">
            <span className="font-mono font-semibold text-[#DC2626]">
              Sponsorlu
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="text-slate-500">Yerel İş Ortağı</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A]">
              {promo.headline}
            </h3>
            <p className="text-sm text-slate-600">{promo.subline}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenOrderModal(promo.brand)}
            className="min-h-[42px] inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.99] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
          >
            <span>{promo.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          {onOpenAdvertiseModal && (
            <button
              type="button"
              onClick={() => onOpenAdvertiseModal('ilan-arasi')}
              className="text-xs font-medium text-slate-400 hover:text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              Reklam verin
            </button>
          )}
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-label={promo.headline}
      className="job-card-perf col-span-full rounded-2xl bg-[#0F172A] text-white border border-slate-800 overflow-hidden"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
        <div className="md:col-span-7 lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-slate-400">
              <span className="font-semibold text-red-400">Öne Çıkan Sponsor</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Törekent &amp; Sincan OSB Hızlı Servis</span>
            </div>
            <h3 className="mt-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight text-white text-balance">
              {promo.headline}
            </h3>
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              {promo.subline}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onOpenOrderModal(promo.brand)}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#EF4444] active:scale-[0.99] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{promo.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {onOpenAdvertiseModal && (
              <button
                type="button"
                onClick={() => onOpenAdvertiseModal('ilan-arasi')}
                className="text-xs font-medium text-slate-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Bu alanda markanız yer alsın →
              </button>
            )}
          </div>
        </div>

        <div className="md:col-span-5 lg:col-span-4 relative min-h-[200px] md:min-h-full bg-slate-900">
          <ResilientImage
            src={imageSrc}
            alt={imageAlt}
            fallbackTitle={promo.headline}
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#0F172A] to-transparent"
          />
        </div>
      </div>
    </aside>
  );
});
