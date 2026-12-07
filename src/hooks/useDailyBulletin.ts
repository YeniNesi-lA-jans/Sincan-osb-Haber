import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BULLETIN_SNAPSHOT,
  JOB_LISTINGS,
  type BulletinSnapshot,
  type JobCategoryId,
  type JobCollar,
  type JobGroup,
  type JobListing,
  type JobSource,
} from '../data/listings';
import { BASELINE_OSB_NEWS, type OsbNewsItem } from '../data/news';

export interface GroundingSourceLink {
  title: string;
  uri: string;
}

interface DailyApiJob {
  id: string;
  title: string;
  company: string;
  summary: string;
  location: string;
  regionFilter: string;
  source: JobSource;
  sourceUrl: string;
  highlight?: string;
  deneyimYok?: boolean;
  isDriver?: boolean;
  group: JobGroup;
  collar: JobCollar;
  categories: Exclude<JobCategoryId, 'all'>[];
  requirements: string[];
  addedDate: string;
}

interface DailyBulletinApiResponse {
  bulletinDate: string;
  lastUpdatedAt: string | null;
  nextAutoUpdateAt: string;
  autoScheduleLabel: string;
  updateTrigger: 'auto' | 'manual' | 'initial';
  weather: {
    city: string;
    temp: string;
    condition: string;
    range: string;
    live: boolean;
  };
  market: {
    usdRate: string;
    goldGram: string;
    liveUsd: boolean;
    liveGold: boolean;
  };
  freshJobs: DailyApiJob[];
  newsItems?: OsbNewsItem[];
  groundingSources: GroundingSourceLink[];
  jobRefreshError: string | null;
  isRefreshing?: boolean;
  error?: string;
  message?: string;
}

function formatIstanbulTimestamp(iso: string | null): string {
  if (!iso) return 'Güncelleniyor...';
  try {
    const date = new Date(iso);
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return 'Bugün';
  }
}

function formatNextAutoUpdate(iso: string | null): string {
  if (!iso) return 'Her gün 08:00 (TSİ)';
  try {
    const date = new Date(iso);
    const formatted = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
    return formatted;
  } catch {
    return 'Her gün 08:00 (TSİ)';
  }
}

export function useDailyBulletin(onToast: (msg: string) => void) {
  const [apiData, setApiData] = useState<DailyBulletinApiResponse | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pollCountRef = useRef(0);

  const fetchBulletin = useCallback(async () => {
    try {
      const res = await fetch('/api/bulletin', { cache: 'no-store' });
      if (!res.ok) return null;
      const json = (await res.json()) as DailyBulletinApiResponse;
      setApiData(json);
      setIsRefreshing(Boolean(json.isRefreshing));
      return json;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    let pollTimer: number | undefined;

    const loadInitial = async () => {
      const data = await fetchBulletin();
      if (!active || !data) return;

      if (data.isRefreshing && pollCountRef.current < 6) {
        pollCountRef.current += 1;
        pollTimer = window.setTimeout(loadInitial, 3500);
      }
    };

    void loadInitial();

    // Check passively once every 10 minutes if tab stays open across 08:00 daily rollover
    const periodicTimer = window.setInterval(() => {
      void fetchBulletin();
    }, 10 * 60 * 1000);

    return () => {
      active = false;
      if (pollTimer) window.clearTimeout(pollTimer);
      window.clearInterval(periodicTimer);
    };
  }, [fetchBulletin]);

  const triggerManualRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/bulletin/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = (await res.json()) as DailyBulletinApiResponse;
      setApiData(json);

      if (res.status === 429 && json.error) {
        onToast(json.error);
      } else if (res.status === 202 && json.message) {
        onToast(json.message);
      } else if (json.jobRefreshError) {
        const liveNewsCount = json.newsItems?.length || 0;
        onToast(
          liveNewsCount > 0
            ? `Sincan OSB haberleri (${liveNewsCount}), hava durumu ve kurlar güncellendi.`
            : 'Hava durumu ve kurlar güncellendi. ' + json.jobRefreshError
        );
      } else {
        const addedJobs = json.freshJobs?.length || 0;
        const addedNews = json.newsItems?.length || 0;
        const details: string[] = [];
        if (addedJobs > 0) details.push(`${addedJobs} yeni ilan`);
        if (addedNews > 0) details.push(`${addedNews} güncel haber`);
        onToast(
          details.length > 0
            ? `Günlük bülten güncellendi (${details.join(', ')}).`
            : 'Günlük bülten, haberler, hava durumu ve kurlar güncellendi.'
        );
      }
    } catch {
      onToast('Güncelleme sunucusuna şu an ulaşılamadı.');
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, onToast]);

  const mergedJobs = useMemo<JobListing[]>(() => {
    const freshRaw = apiData?.freshJobs ?? [];
    if (freshRaw.length === 0) return JOB_LISTINGS;

    const baselineKeys = new Set(
      JOB_LISTINGS.map((j) =>
        `${j.title}|${j.company}`.toLocaleLowerCase('tr-TR')
      )
    );

    const uniqueFresh: JobListing[] = [];
    for (const item of freshRaw) {
      const key = `${item.title}|${item.company}`.toLocaleLowerCase('tr-TR');
      if (baselineKeys.has(key)) continue;
      baselineKeys.add(key);

      const idxNum = String(uniqueFresh.length + 1).padStart(2, '0');
      uniqueFresh.push({
        id: item.id,
        number: `Y${idxNum}`,
        title: item.title,
        company: item.company,
        summary: item.summary,
        location: item.location,
        regionFilter: item.regionFilter,
        source: item.source,
        sourceUrl: item.sourceUrl,
        highlight: item.highlight,
        deneyimYok: item.deneyimYok,
        isDriver: item.isDriver,
        group: item.group,
        collar: item.collar,
        categories: item.categories,
        requirements: item.requirements,
        isDailyFresh: true,
        addedDate: item.addedDate,
        searchIndex: [
          `Y${idxNum}`,
          item.title,
          item.company,
          item.summary,
          item.location,
          item.regionFilter,
          item.source,
          item.highlight || '',
          item.collar === 'beyaz'
            ? 'beyaz yaka ofis mühendis idari yeni bugün'
            : 'mavi yaka saha üretim yeni bugün',
          ...item.requirements,
        ]
          .join(' ')
          .toLocaleLowerCase('tr-TR'),
      });
    }

    return [...uniqueFresh, ...JOB_LISTINGS];
  }, [apiData?.freshJobs]);

  const mergedNews = useMemo<OsbNewsItem[]>(() => {
    const liveItems = Array.isArray(apiData?.newsItems)
      ? apiData.newsItems
      : [];
    if (liveItems.length === 0) return BASELINE_OSB_NEWS;

    const seen = new Set<string>();
    const combined: OsbNewsItem[] = [];

    for (const item of [...liveItems, ...BASELINE_OSB_NEWS]) {
      const key = item.title.trim().toLocaleLowerCase('tr-TR');
      if (!key || seen.has(key)) continue;
      seen.add(key);
      combined.push(item);
    }

    return combined;
  }, [apiData?.newsItems]);

  const liveNewsCount = useMemo(
    () => mergedNews.filter((item) => item.isLiveRss).length,
    [mergedNews]
  );

  const snapshot = useMemo<BulletinSnapshot>(() => {
    const weather = apiData?.weather;
    const market = apiData?.market;
    return {
      city: weather?.city ?? BULLETIN_SNAPSHOT.city,
      temp: weather?.temp ?? BULLETIN_SNAPSHOT.temp,
      weatherCondition:
        weather?.condition ?? BULLETIN_SNAPSHOT.weatherCondition,
      weatherRange: weather?.range ?? BULLETIN_SNAPSHOT.weatherRange,
      usdRate: market?.usdRate ?? BULLETIN_SNAPSHOT.usdRate,
      goldGram: market?.goldGram ?? BULLETIN_SNAPSHOT.goldGram,
      totalJobs: mergedJobs.length,
      vasifsizCount: mergedJobs.filter((j) => j.group === 'vasifsiz').length,
      soforCount: mergedJobs.filter((j) => j.group === 'sofor').length,
      ustaCount: mergedJobs.filter((j) => j.group === 'usta').length,
      beyazYakaCount: mergedJobs.filter((j) => j.collar === 'beyaz').length,
    };
  }, [apiData?.weather, apiData?.market, mergedJobs]);

  const freshCount = useMemo(
    () => mergedJobs.filter((j) => j.isDailyFresh).length,
    [mergedJobs]
  );

  return {
    allJobs: mergedJobs,
    newsItems: mergedNews,
    liveNewsCount,
    snapshot,
    freshCount,
    isRefreshing,
    lastUpdatedLabel: formatIstanbulTimestamp(apiData?.lastUpdatedAt ?? null),
    nextAutoUpdateLabel: formatNextAutoUpdate(
      apiData?.nextAutoUpdateAt ?? null
    ),
    autoScheduleLabel: apiData?.autoScheduleLabel ?? 'Her gün 08:00 (TSİ)',
    groundingSources: apiData?.groundingSources ?? [],
    jobRefreshError: apiData?.jobRefreshError ?? null,
    triggerManualRefresh,
  };
}
