import { memo, useMemo, useState } from 'react';
import { ArrowUpRight, Newspaper } from 'lucide-react';
import {
  NEWS_CATEGORIES,
  type NewsCategoryId,
  type OsbNewsItem,
} from '../data/news';
import { ROTATING_INLINE_SPONSORS } from '../data/listings';
import { SponsorBanner } from './SponsorBanner';
import type { AdPackageId } from './AdvertiseSection';

interface OsbNewsSectionProps {
  newsItems: OsbNewsItem[];
  liveNewsCount: number;
  onOpenOrderModal: (brand: 'pizza' | 'hamburger') => void;
  onOpenAdvertiseModal: (pkg: AdPackageId) => void;
}

const INITIAL_VISIBLE_NEWS = 7;

export const OsbNewsSection = memo(function OsbNewsSection({
  newsItems,
  liveNewsCount,
  onOpenOrderModal,
  onOpenAdvertiseModal,
}: OsbNewsSectionProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<NewsCategoryId>('all');
  const [expanded, setExpanded] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<NewsCategoryId, number>;
    for (const def of NEWS_CATEGORIES) {
      const catId = def.id;
      if (catId === 'all') {
        counts.all = newsItems.length;
      } else if (catId === 'canli') {
        counts.canli = newsItems.filter(
          (item) => item.isLiveRss || item.category === 'canli'
        ).length;
      } else {
        counts[catId] = newsItems.filter(
          (item) => item.category === catId
        ).length;
      }
    }
    return counts;
  }, [newsItems]);

  const filteredNews = useMemo(() => {
    if (selectedCategory === 'all') return newsItems;
    if (selectedCategory === 'canli') {
      return newsItems.filter(
        (item) => item.isLiveRss || item.category === 'canli'
      );
    }
    return newsItems.filter((item) => item.category === selectedCategory);
  }, [newsItems, selectedCategory]);

  const visibleNews = useMemo(
    () =>
      expanded ? filteredNews : filteredNews.slice(0, INITIAL_VISIBLE_NEWS),
    [filteredNews, expanded]
  );

  const leadStory = visibleNews[0] ?? null;
  const secondaryStories = visibleNews.slice(1);
  const remainingCount = Math.max(0, filteredNews.length - visibleNews.length);

  return (
    <section
      id="haberler"
      aria-label="Sincan OSB haberleri ve duyuruları"
      className="bg-white border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="mb-6 pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#EA580C]">
              <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
              <span>03. Bölge Gündemi ve Duyurular</span>
            </div>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
              Sincan OSB Haberleri
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
              ASO 1. OSB, Başkent OSB ve Anadolu OSB (Malıköy) bölgesinden
              yatırım, enerji, ulaşım, eğitim ve güncel web haber akışı.
            </p>
          </div>

          <div className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
            <span className="font-semibold text-[#0F172A]">
              {filteredNews.length} haber &amp; duyuru
            </span>
            {liveNewsCount > 0 && (
              <>
                <span aria-hidden="true" className="mx-1.5 text-slate-300">
                  ·
                </span>
                <span className="text-[#EA580C] font-semibold">
                  {liveNewsCount} canlı web akışı
                </span>
              </>
            )}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Haber kategorileri"
          className="category-scroll flex items-center gap-1.5 overflow-x-auto pb-2 mb-6"
        >
          {NEWS_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.id] ?? 0;
            if (cat.id === 'canli' && count === 0) return null;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setExpanded(false);
                }}
                className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                  active
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400 hover:bg-white'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`ml-1.5 font-mono text-[11px] tabular-nums ${
                    active ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {leadStory && (
          <article className="job-card-perf rounded-2xl bg-slate-50 border border-slate-200/90 p-6 sm:p-8 mb-5 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-slate-500">
                <span className="font-semibold text-[#EA580C]">
                  {leadStory.isLiveRss ? 'Canlı Web Haberi' : 'Öne Çıkan Duyuru'}
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{leadStory.categoryLabel}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>{leadStory.region}</span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">{leadStory.publishedLabel}</span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-snug text-balance">
                {leadStory.title}
              </h3>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-4xl">
                {leadStory.summary}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-mono text-slate-500">
                Kaynak:{' '}
                <strong className="font-semibold text-[#0F172A]">
                  {leadStory.source}
                </strong>
              </span>

              <a
                href={leadStory.url}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-4 py-2 rounded-xl inline-flex items-center gap-1.5 font-semibold text-[#0F172A] bg-white border border-slate-200 hover:border-[#0F172A] hover:text-[#EA580C] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
              >
                <span>Habere Git</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </article>
        )}

        {secondaryStories.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {secondaryStories.map((item) => (
              <article
                key={item.id}
                className="job-card-perf rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-[0_8px_28px_rgb(15,23,42,0.05)] transition-all duration-200 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-500">
                    <span
                      className={`font-semibold ${
                        item.isLiveRss ? 'text-[#EA580C]' : 'text-[#0F172A]'
                      }`}
                    >
                      {item.isLiveRss ? 'Web Akışı' : item.categoryLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>{item.region}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="tabular-nums">{item.publishedLabel}</span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-[#0F172A] leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-400 truncate">
                    {item.source}
                  </span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0F172A] hover:text-[#EA580C] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
                  >
                    <span>Kaynağa Git</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}

        {remainingCount > 0 && (
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl text-sm font-semibold text-[#0F172A] bg-slate-50 border border-slate-200 hover:bg-[#0F172A] hover:text-white hover:border-[#0F172A] transition-colors cursor-pointer"
            >
              Tüm Sincan OSB Haberlerini Göster (+{remainingCount})
            </button>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1">
          <SponsorBanner
            promo={ROTATING_INLINE_SPONSORS[0]}
            onOpenOrderModal={onOpenOrderModal}
            onOpenAdvertiseModal={onOpenAdvertiseModal}
          />
        </div>
      </div>
    </section>
  );
});
