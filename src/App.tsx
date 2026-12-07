import {
  Fragment,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Briefcase, ChevronDown, RotateCcw } from 'lucide-react';
import {
  CATEGORY_DEFINITIONS,
  ROTATING_INLINE_SPONSORS,
  WHITE_COLLAR_PIZZA_PROMO,
  type JobCategoryId,
  type JobGroup,
  type JobListing,
} from './data/listings';
import { useDailyBulletin } from './hooks/useDailyBulletin';
import { AdvertiseModal } from './components/AdvertiseModal';
import { AdvertiseSection, type AdPackageId } from './components/AdvertiseSection';
import { BulletinFooter } from './components/BulletinFooter';
import { BulletinHeader } from './components/BulletinHeader';
import { BulletinHero } from './components/BulletinHero';
import { FilterToolbar } from './components/FilterToolbar';
import { JobCard } from './components/JobCard';
import { JobDetailDrawer } from './components/JobDetailDrawer';
import { OsbNewsSection } from './components/OsbNewsSection';
import { SponsorBanner } from './components/SponsorBanner';
import { QuickOrderModal } from './components/QuickOrderModal';

const SAVED_JOBS_KEY = 'sincan_osb_saved_jobs';
const PAGE_SIZE = 18;
const INLINE_AD_INTERVAL = 4;

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] =
    useState<JobCategoryId>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('Tüm Bölgeler');
  const [onlyNoExperience, setOnlyNoExperience] = useState(false);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [activeGroupOverride, setActiveGroupOverride] =
    useState<JobGroup | null>(null);
  const [visibleBlueCount, setVisibleBlueCount] = useState(PAGE_SIZE);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_JOBS_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  });

  const [activeJob, setActiveJob] = useState<JobListing | null>(null);
  const [orderModalBrand, setOrderModalBrand] = useState<
    'pizza' | 'hamburger' | null
  >(null);
  const [advertiseModalPkg, setAdvertiseModalPkg] =
    useState<AdPackageId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const {
    allJobs,
    newsItems,
    liveNewsCount,
    snapshot,
    freshCount,
    isRefreshing,
    lastUpdatedLabel,
    nextAutoUpdateLabel,
    autoScheduleLabel,
    groundingSources,
    triggerManualRefresh,
  } = useDailyBulletin(showToast);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_JOBS_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    setVisibleBlueCount(PAGE_SIZE);
  }, [
    deferredSearchQuery,
    selectedCategory,
    selectedRegion,
    onlyNoExperience,
    showSavedOnly,
    activeGroupOverride,
  ]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<JobCategoryId, number>;
    for (const def of CATEGORY_DEFINITIONS) {
      const catId = def.id;
      if (catId === 'all') {
        counts.all = allJobs.length;
      } else {
        counts[catId] = allJobs.filter((job) =>
          job.categories.includes(catId)
        ).length;
      }
    }
    return counts;
  }, [allJobs]);

  const handleToggleSave = useCallback(
    (jobId: string) => {
      setSavedIds((prev) => {
        const exists = prev.includes(jobId);
        const next = exists
          ? prev.filter((id) => id !== jobId)
          : [...prev, jobId];
        showToast(
          exists
            ? 'İlan kaydedilenlerden çıkarıldı.'
            : 'İlan kaydedilenlere eklendi.'
        );
        return next;
      });
    },
    [showToast]
  );

  const handleOpenDetail = useCallback((job: JobListing) => {
    setActiveJob(job);
  }, []);

  const handleOpenOrderModal = useCallback((brand: 'pizza' | 'hamburger') => {
    setOrderModalBrand(brand);
  }, []);

  const handleOpenAdvertiseModal = useCallback((pkg: AdPackageId) => {
    setAdvertiseModalPkg(pkg);
  }, []);

  const handleCopyJobSummary = useCallback(
    async (job: JobListing) => {
      const text = [
        `${job.number} / ${job.title} - ${job.company}`,
        job.summary,
        `Konum: ${job.location}${job.highlight ? ` · ${job.highlight}` : ''} · Kaynak: ${job.source}`,
        `Başvuru: ${job.sourceUrl}`,
      ].join('\n');

      try {
        await navigator.clipboard.writeText(text);
        showToast('İlan özeti panoya kopyalandı.');
      } catch {
        showToast('Kopyalama desteklenmedi, kaynak linkini kullanabilirsiniz.');
      }
    },
    [showToast]
  );

  const handleQuickGroupSelect = useCallback((group: JobGroup) => {
    setSearchQuery('');
    setSelectedRegion('Tüm Bölgeler');
    setOnlyNoExperience(false);
    setShowSavedOnly(false);

    if (group === 'vasifsiz') {
      setSelectedCategory('vasifsiz');
      setActiveGroupOverride('vasifsiz');
    } else if (group === 'sofor') {
      setSelectedCategory('sofor');
      setActiveGroupOverride('sofor');
    } else if (group === 'beyaz-yaka') {
      setSelectedCategory('beyaz-yaka');
      setActiveGroupOverride('beyaz-yaka');
    } else {
      setSelectedCategory('all');
      setActiveGroupOverride('usta');
    }

    window.setTimeout(() => {
      const targetId = group === 'beyaz-yaka' ? 'beyaz-yaka' : 'ilanlar';
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  }, []);

  const handleCategoryChange = useCallback((category: JobCategoryId) => {
    setSelectedCategory(category);
    setActiveGroupOverride(null);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedRegion('Tüm Bölgeler');
    setOnlyNoExperience(false);
    setShowSavedOnly(false);
    setActiveGroupOverride(null);
  }, []);

  const filteredJobs = useMemo(() => {
    const normalizedQuery = deferredSearchQuery
      .trim()
      .toLocaleLowerCase('tr-TR');

    return allJobs.filter((job) => {
      if (showSavedOnly && !savedSet.has(job.id)) {
        return false;
      }
      if (onlyNoExperience && !job.deneyimYok) {
        return false;
      }
      if (activeGroupOverride && job.group !== activeGroupOverride) {
        return false;
      }
      if (
        selectedCategory !== 'all' &&
        !job.categories.includes(selectedCategory)
      ) {
        return false;
      }
      if (
        selectedRegion !== 'Tüm Bölgeler' &&
        job.regionFilter !== selectedRegion
      ) {
        return false;
      }
      if (normalizedQuery && !job.searchIndex.includes(normalizedQuery)) {
        return false;
      }
      return true;
    });
  }, [
    allJobs,
    deferredSearchQuery,
    selectedCategory,
    selectedRegion,
    onlyNoExperience,
    showSavedOnly,
    savedSet,
    activeGroupOverride,
  ]);

  const blueCollarJobs = useMemo(
    () => filteredJobs.filter((job) => job.collar === 'mavi'),
    [filteredJobs]
  );

  const whiteCollarJobs = useMemo(
    () => filteredJobs.filter((job) => job.collar === 'beyaz'),
    [filteredJobs]
  );

  const visibleBlueJobs = useMemo(
    () => blueCollarJobs.slice(0, visibleBlueCount),
    [blueCollarJobs, visibleBlueCount]
  );

  const remainingBlueCount = Math.max(
    0,
    blueCollarJobs.length - visibleBlueJobs.length
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedRegion !== 'Tüm Bölgeler' ||
    onlyNoExperience ||
    showSavedOnly ||
    activeGroupOverride !== null;

  const activeHeroGroup: JobGroup | null =
    activeGroupOverride ??
    (selectedCategory === 'vasifsiz'
      ? 'vasifsiz'
      : selectedCategory === 'sofor'
        ? 'sofor'
        : selectedCategory === 'beyaz-yaka'
          ? 'beyaz-yaka'
          : null);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <BulletinHeader
        snapshot={snapshot}
        savedCount={savedIds.length}
        showSavedOnly={showSavedOnly}
        lastUpdatedLabel={lastUpdatedLabel}
        autoScheduleLabel={autoScheduleLabel}
        isRefreshing={isRefreshing}
        onManualRefresh={triggerManualRefresh}
        onSelectSaved={() => setShowSavedOnly(true)}
        onResetToAll={handleResetFilters}
        onOpenOrderModal={handleOpenOrderModal}
        onOpenAdvertiseModal={handleOpenAdvertiseModal}
      />

      <main className="flex-1">
        <BulletinHero
          snapshot={snapshot}
          freshCount={freshCount}
          activeGroupFilter={activeHeroGroup}
          onQuickGroupSelect={handleQuickGroupSelect}
          onOpenAdvertiseModal={handleOpenAdvertiseModal}
        />

        <FilterToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          selectedRegion={selectedRegion}
          onRegionChange={setSelectedRegion}
          onlyNoExperience={onlyNoExperience}
          onToggleNoExperience={() => setOnlyNoExperience((v) => !v)}
          showSavedOnly={showSavedOnly}
          onToggleSavedOnly={() => setShowSavedOnly((v) => !v)}
          savedCount={savedIds.length}
          categoryCounts={categoryCounts}
          filteredCount={filteredJobs.length}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={handleResetFilters}
        />

        {filteredJobs.length === 0 ? (
          <section
            id="ilanlar"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
          >
            <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
              <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                {showSavedOnly
                  ? 'Henüz kaydedilmiş ilanınız yok'
                  : 'Aramanıza uygun ilan bulunamadı'}
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {showSavedOnly
                  ? 'Beğendiğiniz ilanların sağ üstündeki kaydet ikonuna dokunarak burada toplayabilirsiniz.'
                  : `Farklı bir anahtar kelime deneyebilir veya aktif filtreleri sıfırlayarak tüm ${snapshot.totalJobs} ilana dönebilirsiniz.`}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA580C] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Tüm İlanları Göster ({snapshot.totalJobs})</span>
                </button>
              </div>
            </div>
          </section>
        ) : (
          <>
            {blueCollarJobs.length > 0 && (
              <section
                id="ilanlar"
                aria-label="Saha, üretim, şoför ve usta iş ilanları"
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12"
              >
                <div className="mb-6 pb-4 border-b border-slate-200 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-medium text-[#EA580C]">
                      01. Saha ve Üretim Kadroları
                    </p>
                    <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                      Mavi Yaka, Şoför ve Usta İlanları
                    </h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums">
                      {blueCollarJobs.length} ilan
                    </span>
                    {whiteCollarJobs.length > 0 && (
                      <a
                        href="#beyaz-yaka"
                        className="text-xs font-semibold text-[#1D4ED8] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        Beyaz Yaka ({whiteCollarJobs.length}) →
                      </a>
                    )}
                  </div>
                </div>

                {activeGroupOverride === 'usta' && (
                  <div className="mb-5 pb-3 border-b border-slate-200 flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-[#0F172A]">
                      Şu an yalnızca{' '}
                      <strong className="font-semibold">
                        Usta &amp; Teknik ({snapshot.ustaCount} ilan)
                      </strong>{' '}
                      grubunu görüntülüyorsunuz.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-xs font-semibold text-[#EA580C] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Tümünü Göster
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleBlueJobs.map((job, idx) => {
                    const position = idx + 1;
                    const shouldInjectAd =
                      position % INLINE_AD_INTERVAL === 0 &&
                      position < visibleBlueJobs.length;
                    const adIndex =
                      Math.floor(position / INLINE_AD_INTERVAL) - 1;
                    const inlineSponsor = shouldInjectAd
                      ? ROTATING_INLINE_SPONSORS[
                          adIndex % ROTATING_INLINE_SPONSORS.length
                        ]
                      : undefined;

                    return (
                      <Fragment key={job.id}>
                        <JobCard
                          job={job}
                          isSaved={savedSet.has(job.id)}
                          onToggleSave={handleToggleSave}
                          onOpenDetail={handleOpenDetail}
                        />
                        {inlineSponsor && (
                          <SponsorBanner
                            promo={inlineSponsor}
                            onOpenOrderModal={handleOpenOrderModal}
                            onOpenAdvertiseModal={handleOpenAdvertiseModal}
                          />
                        )}
                      </Fragment>
                    );
                  })}
                </div>

                {remainingBlueCount > 0 && (
                  <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="font-mono text-xs text-slate-500 tabular-nums">
                      {visibleBlueJobs.length} / {blueCollarJobs.length} saha
                      ilanı yüklendi
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-2.5 w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={() =>
                          setVisibleBlueCount((prev) => prev + PAGE_SIZE)
                        }
                        className="flex-1 sm:flex-initial min-h-[44px] px-5 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0F172A] hover:bg-[#EA580C] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>
                          Daha Fazla İlan Göster (+
                          {Math.min(PAGE_SIZE, remainingBlueCount)})
                        </span>
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setVisibleBlueCount(blueCollarJobs.length)
                        }
                        className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0F172A] bg-white border border-slate-200 hover:border-slate-400 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Tümünü Yükle ({blueCollarJobs.length})
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {whiteCollarJobs.length > 0 && (
              <section
                id="beyaz-yaka"
                aria-label="Beyaz yaka iş ilanları"
                className="border-t border-slate-200/80 bg-slate-100/70"
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                  <div className="mb-6 pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#1D4ED8]">
                        <Briefcase className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>02. Ofis, Mühendislik ve İdari</span>
                      </div>
                      <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
                        Beyaz Yaka İlanları
                      </h2>
                      <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
                        Sincan OSB, Başkent OSB ve Anadolu OSB fabrikalarındaki
                        mühendislik, insan kaynakları, muhasebe, satınalma, dış
                        ticaret, İSG ve üretim planlama kadroları.
                      </p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums whitespace-nowrap">
                        {whiteCollarJobs.length} beyaz yaka ilanı
                      </span>
                      <a
                        href="#haberler"
                        className="text-xs font-semibold text-[#EA580C] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        Haberler ({newsItems.length}) →
                      </a>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {whiteCollarJobs.map((job, idx) => {
                      const position = idx + 1;
                      const showOfficePizzaAd =
                        (position === 4 || position === 8) &&
                        position < whiteCollarJobs.length;

                      return (
                        <Fragment key={job.id}>
                          <JobCard
                            job={job}
                            isSaved={savedSet.has(job.id)}
                            onToggleSave={handleToggleSave}
                            onOpenDetail={handleOpenDetail}
                          />
                          {showOfficePizzaAd && (
                            <SponsorBanner
                              promo={
                                position === 4
                                  ? WHITE_COLLAR_PIZZA_PROMO
                                  : ROTATING_INLINE_SPONSORS[0]
                              }
                              onOpenOrderModal={handleOpenOrderModal}
                              onOpenAdvertiseModal={handleOpenAdvertiseModal}
                            />
                          )}
                        </Fragment>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <OsbNewsSection
          newsItems={newsItems}
          liveNewsCount={liveNewsCount}
          onOpenOrderModal={handleOpenOrderModal}
          onOpenAdvertiseModal={handleOpenAdvertiseModal}
        />

        <AdvertiseSection
          totalJobs={snapshot.totalJobs}
          totalNews={newsItems.length}
          onSelectPackage={handleOpenAdvertiseModal}
        />
      </main>

      <BulletinFooter
        nextAutoUpdateLabel={nextAutoUpdateLabel}
        groundingSources={groundingSources}
        onOpenOrderModal={handleOpenOrderModal}
        onOpenAdvertiseModal={handleOpenAdvertiseModal}
      />

      <JobDetailDrawer
        job={activeJob}
        isSaved={activeJob ? savedSet.has(activeJob.id) : false}
        onClose={() => setActiveJob(null)}
        onToggleSave={handleToggleSave}
        onCopySummary={handleCopyJobSummary}
      />

      <QuickOrderModal
        initialBrand={orderModalBrand}
        onClose={() => setOrderModalBrand(null)}
        onOrderCopied={showToast}
      />

      <AdvertiseModal
        selectedPackage={advertiseModalPkg}
        onClose={() => setAdvertiseModalPkg(null)}
        onFeedback={showToast}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-[#0F172A] text-white border border-slate-700 px-4 py-3 text-xs sm:text-sm font-medium shadow-xl max-w-sm"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
