import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = 3000;
const HOST = '0.0.0.0';
const CACHE_DIR = path.resolve(process.cwd(), 'data');
const CACHE_FILE = path.resolve(CACHE_DIR, 'daily-bulletin-cache.json');
const MANUAL_REFRESH_COOLDOWN_MS = 60_000;
const SCHEDULER_CHECK_INTERVAL_MS = 15 * 60 * 1000;
const DAILY_UPDATE_HOUR_ISTANBUL = 8;

type ValidSource =
  | 'Kariyer.net'
  | 'İŞKUR'
  | 'İşin Olsun'
  | 'sahibinden'
  | 'ASO 1. OSB';

type ValidCategory =
  | 'vasifsiz'
  | 'sofor'
  | 'cnc'
  | 'kaynak'
  | 'uretim'
  | 'depo'
  | 'elektrik'
  | 'muhendis'
  | 'vardiyali'
  | 'ofis'
  | 'beyaz-yaka';

interface DailyFreshJob {
  id: string;
  title: string;
  company: string;
  summary: string;
  location: string;
  regionFilter: string;
  source: ValidSource;
  sourceUrl: string;
  highlight?: string;
  deneyimYok?: boolean;
  isDriver?: boolean;
  group: 'vasifsiz' | 'sofor' | 'usta' | 'beyaz-yaka';
  collar: 'mavi' | 'beyaz';
  categories: ValidCategory[];
  requirements: string[];
  addedDate: string;
}

interface GroundingLink {
  title: string;
  uri: string;
}

interface LiveRssNewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedLabel: string;
  category: 'yatirim' | 'enerji' | 'ulasim' | 'istihdam' | 'canli';
  categoryLabel: string;
  region: string;
  isLiveRss: true;
}

interface DailyBulletinPayload {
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
  freshJobs: DailyFreshJob[];
  newsItems: LiveRssNewsItem[];
  groundingSources: GroundingLink[];
  jobRefreshError: string | null;
}

const DEFAULT_SOURCE_URLS: Record<ValidSource, string> = {
  'Kariyer.net': 'https://www.kariyer.net/is-ilanlari/ankara-sincan',
  'İŞKUR': 'https://esube.iskur.gov.tr/Istihdam/AcikIsIlanAra.aspx',
  'İşin Olsun': 'https://isinolsun.com/is-ilanlari/ankara-sincan',
  sahibinden: 'https://www.sahibinden.com/is-ilanlari/ankara-sincan',
  'ASO 1. OSB': 'https://www.aso1osbeleman.com',
};

const VALID_SOURCES = new Set<ValidSource>([
  'Kariyer.net',
  'İŞKUR',
  'İşin Olsun',
  'sahibinden',
  'ASO 1. OSB',
]);

const VALID_CATEGORIES = new Set<ValidCategory>([
  'vasifsiz',
  'sofor',
  'cnc',
  'kaynak',
  'uretim',
  'depo',
  'elektrik',
  'muhendis',
  'vardiyali',
  'ofis',
  'beyaz-yaka',
]);

const VALID_REGIONS = new Set([
  'Sincan OSB',
  'Sincan',
  'Başkent OSB',
  'Malıköy',
  'ASO-2',
  'Alcı OSB',
]);

function getIstanbulDateParts(date: Date = new Date()): {
  dateKey: string;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Istanbul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hourNum = Number(map.hour === '24' ? '0' : map.hour);
  return {
    dateKey: `${map.year}-${map.month}-${map.day}`,
    hour: Number.isFinite(hourNum) ? hourNum : 0,
    minute: Number(map.minute) || 0,
  };
}

function computeNextAutoUpdateIso(now: Date = new Date()): string {
  // Europe/Istanbul is fixed UTC+3 year-round.
  const istanbulOffsetMs = 3 * 60 * 60 * 1000;
  const istanbulNow = new Date(now.getTime() + istanbulOffsetMs);
  const nextUtc = new Date(
    Date.UTC(
      istanbulNow.getUTCFullYear(),
      istanbulNow.getUTCMonth(),
      istanbulNow.getUTCDate(),
      DAILY_UPDATE_HOUR_ISTANBUL - 3,
      0,
      0,
      0
    )
  );
  if (nextUtc.getTime() <= now.getTime()) {
    nextUtc.setUTCDate(nextUtc.getUTCDate() + 1);
  }
  return nextUtc.toISOString();
}

function isSafeHttpUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function mapWmoWeatherToTurkish(code: number): string {
  if (code === 0) return 'AÇIK';
  if (code === 1) return 'AZ BULUTLU';
  if (code === 2) return 'PARÇALI BULUTLU';
  if (code === 3) return 'BULUTLU';
  if (code === 45 || code === 48) return 'SİSLİ';
  if (code >= 51 && code <= 57) return 'ÇİSELEME';
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return 'YAĞMURLU';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'KAR';
  if (code >= 95 && code <= 99) return 'FIRTINALI';
  return 'PARÇALI BULUTLU';
}

function formatTrDecimal(value: number): string {
  return value.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function createDefaultCache(): DailyBulletinPayload {
  return {
    bulletinDate: '',
    lastUpdatedAt: null,
    nextAutoUpdateAt: computeNextAutoUpdateIso(),
    autoScheduleLabel: 'Her gün 08:00 (TSİ)',
    updateTrigger: 'initial',
    weather: {
      city: 'Sincan',
      temp: '2°C',
      condition: 'KAR',
      range: 'Gece -4°C / Gündüz 3°C',
      live: false,
    },
    market: {
      usdRate: '50,99',
      goldGram: '6.090 TL',
      liveUsd: false,
      liveGold: false,
    },
    freshJobs: [],
    newsItems: [],
    groundingSources: [],
    jobRefreshError: null,
  };
}

function loadCacheFromDisk(): DailyBulletinPayload {
  const fallback = createDefaultCache();
  try {
    if (!fs.existsSync(CACHE_FILE)) return fallback;
    const raw = fs.readFileSync(CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DailyBulletinPayload>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      ...fallback,
      ...parsed,
      nextAutoUpdateAt: computeNextAutoUpdateIso(),
      weather: { ...fallback.weather, ...(parsed.weather || {}) },
      market: { ...fallback.market, ...(parsed.market || {}) },
      freshJobs: Array.isArray(parsed.freshJobs) ? parsed.freshJobs : [],
      newsItems: Array.isArray(parsed.newsItems) ? parsed.newsItems : [],
      groundingSources: Array.isArray(parsed.groundingSources)
        ? parsed.groundingSources
        : [],
    };
  } catch {
    return fallback;
  }
}

function saveCacheToDisk(data: DailyBulletinPayload): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    const tempFile = `${CACHE_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, CACHE_FILE);
  } catch (err) {
    console.error('[daily-bulletin] Failed to persist cache:', err);
  }
}

async function fetchSincanWeather(): Promise<DailyBulletinPayload['weather'] | null> {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=39.9742&longitude=32.5819&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Europe%2FIstanbul&forecast_days=1';
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      current?: { temperature_2m?: number; weather_code?: number };
      daily?: { temperature_2m_min?: number[]; temperature_2m_max?: number[] };
    };
    const currentTemp = json.current?.temperature_2m;
    const weatherCode = json.current?.weather_code;
    const minTemp = json.daily?.temperature_2m_min?.[0];
    const maxTemp = json.daily?.temperature_2m_max?.[0];

    if (typeof currentTemp !== 'number' || typeof weatherCode !== 'number') {
      return null;
    }

    const roundedCurrent = Math.round(currentTemp);
    const roundedMin =
      typeof minTemp === 'number' ? Math.round(minTemp) : roundedCurrent - 4;
    const roundedMax =
      typeof maxTemp === 'number' ? Math.round(maxTemp) : roundedCurrent + 3;

    return {
      city: 'Sincan',
      temp: `${roundedCurrent}°C`,
      condition: mapWmoWeatherToTurkish(weatherCode),
      range: `Gece ${roundedMin}°C / Gündüz ${roundedMax}°C`,
      live: true,
    };
  } catch {
    return null;
  }
}

async function fetchLiveUsdTry(): Promise<{ formatted: string; numeric: number } | null> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { rates?: { TRY?: number } };
    const rate = json.rates?.TRY;
    if (typeof rate !== 'number' || !Number.isFinite(rate) || rate <= 0) {
      return null;
    }
    return {
      formatted: formatTrDecimal(rate),
      numeric: rate,
    };
  } catch {
    return null;
  }
}

async function fetchLiveGoldGramTry(usdTry: number | null): Promise<string | null> {
  if (!usdTry || !Number.isFinite(usdTry) || usdTry <= 0) return null;
  try {
    const res = await fetch('https://api.gold-api.com/price/XAU', {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { price?: number };
    const ounceUsd = json.price;
    if (typeof ounceUsd !== 'number' || !Number.isFinite(ounceUsd) || ounceUsd <= 0) {
      return null;
    }
    const gramTry = Math.round((ounceUsd / 31.1034768) * usdTry);
    return `${gramTry.toLocaleString('tr-TR')} TL`;
  } catch {
    return null;
  }
}

function decodeXmlEntities(raw: string): string {
  const withoutCdata = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return withoutCdata
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code < 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    });
}

function stripHtmlTags(raw: string): string {
  return decodeXmlEntities(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyRssNewsMeta(text: string): {
  category: LiveRssNewsItem['category'];
  categoryLabel: string;
  region: string;
} {
  const lower = text.toLocaleLowerCase('tr-TR');

  let region = 'Sincan OSB';
  if (lower.includes('başkent osb')) region = 'Başkent OSB';
  else if (lower.includes('anadolu osb') || lower.includes('malıköy'))
    region = 'Malıköy · Anadolu OSB';
  else if (lower.includes('aso 1. osb') || lower.includes('1. osb'))
    region = 'Sincan 1. OSB';
  else if (lower.includes('aso 2') || lower.includes('aso-2'))
    region = 'ASO-2 OSB';
  else if (lower.includes('temelli')) region = 'Sincan · Temelli';

  if (
    lower.includes('enerji') ||
    lower.includes('elektrik') ||
    /(?:^|\s)ges(?:\s|$|[.,;:])/.test(lower) ||
    lower.includes('güneş') ||
    lower.includes('trafo') ||
    lower.includes('kesinti') ||
    lower.includes('içme suyu') ||
    lower.includes('yağmur suyu')
  ) {
    return {
      category: 'enerji',
      categoryLabel: 'Enerji & Altyapı',
      region,
    };
  }
  if (
    lower.includes('istihdam') ||
    lower.includes('işçi') ||
    lower.includes('personel') ||
    lower.includes('işkur') ||
    lower.includes('meslek') ||
    lower.includes('eğitim') ||
    lower.includes('kolej')
  ) {
    return {
      category: 'istihdam',
      categoryLabel: 'İstihdam & Eğitim',
      region,
    };
  }
  if (
    lower.includes('yol') ||
    lower.includes('ulaşım') ||
    lower.includes('otobüs') ||
    lower.includes('ego') ||
    lower.includes('tren') ||
    lower.includes('trafik') ||
    lower.includes('cadde')
  ) {
    return {
      category: 'ulasim',
      categoryLabel: 'Ulaşım & Duyuru',
      region,
    };
  }
  if (
    lower.includes('yatırım') ||
    lower.includes('ihracat') ||
    lower.includes('fabrika') ||
    lower.includes('üretim') ||
    lower.includes('ödül') ||
    lower.includes('savunma') ||
    lower.includes('sanayi')
  ) {
    return {
      category: 'yatirim',
      categoryLabel: 'Yatırım & Sanayi',
      region,
    };
  }

  return {
    category: 'canli',
    categoryLabel: 'Web Akışı',
    region,
  };
}

function formatRssDateTr(rawDate: string): string {
  try {
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return 'Güncel';
    return new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(parsed);
  } catch {
    return 'Güncel';
  }
}

async function fetchLiveSincanOsbNewsRss(): Promise<LiveRssNewsItem[]> {
  const rssUrl =
    'https://news.google.com/rss/search?q=%22Sincan+OSB%22+OR+%22ASO+1.+OSB%22+OR+%22Ba%C5%9Fkent+OSB%22+OR+%22Anadolu+OSB%22&hl=tr&gl=TR&ceid=TR:tr';
  try {
    const res = await fetch(rssUrl, {
      signal: AbortSignal.timeout(8000),
      headers: {
        Accept: 'application/rss+xml, application/xml, text/xml',
        'User-Agent': 'SincanOSBIsBulteni/1.0',
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

    const items: LiveRssNewsItem[] = [];
    const seenTitles = new Set<string>();

    for (const block of itemMatches) {
      const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '';
      const rawLink = block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] ?? '';
      const rawPubDate =
        block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] ?? '';
      const rawSource =
        block.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/i)?.[1] ?? '';
      const rawDesc =
        block.match(/<description>([\s\S]*?)<\/description>/i)?.[1] ?? '';

      const link = decodeXmlEntities(rawLink).trim();
      if (!isSafeHttpUrl(link)) continue;

      const source = stripHtmlTags(rawSource).slice(0, 48) || 'Google Haberler';
      let title = stripHtmlTags(rawTitle);
      if (source && title.endsWith(` - ${source}`)) {
        title = title.slice(0, -(source.length + 3)).trim();
      } else if (source && title.endsWith(` ${source}`)) {
        title = title.slice(0, -(source.length + 1)).trim();
      }
      title = title.slice(0, 140);
      if (!title || title.length < 12) continue;

      const dedupeKey = title.toLocaleLowerCase('tr-TR');
      if (seenTitles.has(dedupeKey)) continue;
      seenTitles.add(dedupeKey);

      const publishedLabel = formatRssDateTr(rawPubDate);
      const cleanedDesc = stripHtmlTags(rawDesc);
      const descLower = cleanedDesc.toLocaleLowerCase('tr-TR');
      const isRedundantDesc =
        !cleanedDesc ||
        cleanedDesc.length <= 24 ||
        descLower === dedupeKey ||
        descLower.startsWith(dedupeKey.slice(0, Math.min(36, dedupeKey.length)));

      const meta = classifyRssNewsMeta(`${title} ${isRedundantDesc ? '' : cleanedDesc}`);
      const summary = isRedundantDesc
        ? `${source} kaynağında ${publishedLabel} tarihinde yayımlanan ${meta.region} gelişmesi. Haberin tam metni için kaynak bağlantısına gidebilirsiniz.`
        : cleanedDesc.slice(0, 210);

      items.push({
        id: `rss-${items.length + 1}-${Buffer.from(dedupeKey.slice(0, 24)).toString('hex').slice(0, 8)}`,
        title,
        summary,
        source,
        url: link,
        publishedLabel,
        category: meta.category,
        categoryLabel: meta.categoryLabel,
        region: meta.region,
        isLiveRss: true,
      });

      if (items.length >= 8) break;
    }

    return items;
  } catch (err) {
    console.error('[daily-bulletin] Live RSS news fetch failed:', err);
    return [];
  }
}

function formatGeminiErrorTurkish(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('429') || lower.includes('quota') || lower.includes('resource_exhausted')) {
    return 'AI ilan tarama kotası geçici olarak doldu (Settings > Secrets üzerinden faturalandırmalı anahtar seçebilirsiniz). Canlı hava durumu, döviz ve mevcut ilanlar güncellendi.';
  }
  if (lower.includes('403') || lower.includes('400') || lower.includes('api_key_invalid') || lower.includes('permission_denied')) {
    return 'AI ilan taraması için API anahtarını Settings > Secrets bölümünden kontrol ediniz. Canlı hava durumu ve kurlar güncellendi.';
  }
  return 'AI ilan taraması şu an tamamlanamadı; canlı hava durumu, kurlar ve mevcut bülten korunuyor.';
}

function extractJsonBlock(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fenced ? fenced[1] : text).trim();
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(candidate.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function sanitizeRegion(raw: unknown): string {
  if (typeof raw !== 'string') return 'Sincan OSB';
  const trimmed = raw.trim();
  if (VALID_REGIONS.has(trimmed)) return trimmed;
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  if (lower.includes('başkent')) return 'Başkent OSB';
  if (lower.includes('malıköy') || lower.includes('anadolu')) return 'Malıköy';
  if (lower.includes('aso-2') || lower.includes('aso 2')) return 'ASO-2';
  if (lower.includes('alcı')) return 'Alcı OSB';
  if (lower.includes('osb')) return 'Sincan OSB';
  return 'Sincan';
}

function sanitizeDailyJobs(rawJobs: unknown, dateKey: string): DailyFreshJob[] {
  if (!Array.isArray(rawJobs)) return [];
  const seen = new Set<string>();
  const cleaned: DailyFreshJob[] = [];

  for (const item of rawJobs) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title =
      typeof obj.title === 'string'
        ? obj.title.trim().slice(0, 64).toLocaleUpperCase('tr-TR')
        : '';
    const company =
      typeof obj.company === 'string' ? obj.company.trim().slice(0, 60) : '';
    const summary =
      typeof obj.summary === 'string' ? obj.summary.trim().slice(0, 160) : '';

    if (!title || !company || !summary) continue;

    const dedupeKey = `${title}|${company}`.toLocaleLowerCase('tr-TR');
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const source: ValidSource =
      typeof obj.source === 'string' && VALID_SOURCES.has(obj.source as ValidSource)
        ? (obj.source as ValidSource)
        : 'Kariyer.net';

    const sourceUrl = isSafeHttpUrl(obj.sourceUrl)
      ? obj.sourceUrl
      : DEFAULT_SOURCE_URLS[source];

    const collar: 'mavi' | 'beyaz' = obj.collar === 'beyaz' ? 'beyaz' : 'mavi';
    const deneyimYok = obj.deneyimYok === true;
    const isDriver = obj.isDriver === true;

    let group: DailyFreshJob['group'] = 'vasifsiz';
    if (collar === 'beyaz') {
      group = 'beyaz-yaka';
    } else if (isDriver || obj.group === 'sofor') {
      group = 'sofor';
    } else if (obj.group === 'usta') {
      group = 'usta';
    }

    const rawCats = Array.isArray(obj.categories) ? obj.categories : [];
    const catSet = new Set<ValidCategory>();
    for (const c of rawCats) {
      if (typeof c === 'string' && VALID_CATEGORIES.has(c as ValidCategory)) {
        catSet.add(c as ValidCategory);
      }
    }
    if (collar === 'beyaz') catSet.add('beyaz-yaka');
    if (isDriver) catSet.add('sofor');
    if (deneyimYok) catSet.add('vasifsiz');
    if (catSet.size === 0) {
      catSet.add(collar === 'beyaz' ? 'ofis' : 'uretim');
    }

    const rawReqs = Array.isArray(obj.requirements) ? obj.requirements : [];
    const requirements = rawReqs
      .filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
      .map((r) => r.trim().slice(0, 110))
      .slice(0, 4);

    if (requirements.length === 0) {
      requirements.push(
        deneyimYok
          ? 'Deneyim şartı aranmamaktadır'
          : 'Güncel başvuru şartlarını kaynak portaldan teyit ediniz'
      );
    }

    const location =
      typeof obj.location === 'string' && obj.location.trim().length > 0
        ? obj.location.trim().slice(0, 40)
        : 'Sincan OSB';

    const highlight =
      typeof obj.highlight === 'string' && obj.highlight.trim().length > 0
        ? obj.highlight.trim().slice(0, 28)
        : undefined;

    cleaned.push({
      id: `daily-${dateKey}-${cleaned.length + 1}`,
      title,
      company,
      summary,
      location,
      regionFilter: sanitizeRegion(obj.regionFilter || location),
      source,
      sourceUrl,
      highlight,
      deneyimYok,
      isDriver,
      group,
      collar,
      categories: Array.from(catSet),
      requirements,
      addedDate: dateKey,
    });

    if (cleaned.length >= 10) break;
  }

  return cleaned;
}

async function fetchGeminiDailyJobsAndGold(dateKey: string): Promise<{
  freshJobs: DailyFreshJob[];
  goldGram: string | null;
  groundingSources: GroundingLink[];
  error: string | null;
}> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      freshJobs: [],
      goldGram: null,
      groundingSources: [],
      error:
        'Günlük web ilan taraması için GEMINI_API_KEY henüz yapılandırılmamış; canlı hava durumu ve kurlar güncellendi.',
    };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `Bugünün tarihi (${dateKey}) itibarıyla Ankara Sincan OSB (ASO 1. OSB), Başkent OSB, Malıköy Anadolu OSB ve ASO-2 bölgesindeki güncel iş ilanlarını (Kariyer.net, İŞKUR, ASO 1. OSB Eleman Sistemi, İşin Olsun) ve bugünkü Türkiye gram altın fiyatını (TL) web'de ara.

Yalnızca aşağıdaki yapıda geçerli bir JSON nesnesi döndür (ekstra açıklama yazma):
\`\`\`json
{
  "goldGram": "6.090 TL",
  "jobs": [
    {
      "title": "ÜRETİM OPERATÖRÜ",
      "company": "Firma Adı",
      "summary": "Sincan OSB. Kısa net özet (en fazla 100 karakter).",
      "location": "Sincan OSB",
      "regionFilter": "Sincan OSB",
      "source": "Kariyer.net",
      "highlight": "Servis + Yemek",
      "deneyimYok": true,
      "isDriver": false,
      "group": "vasifsiz",
      "collar": "mavi",
      "categories": ["vasifsiz", "uretim"],
      "requirements": ["Kısa şart 1", "Kısa şart 2"]
    }
  ]
}
\`\`\`

Kurallar:
- 6 ila 8 adet gerçek ve güncel Sincan / OSB ilanı döndür (en az 2 tanesi "collar": "beyaz" beyaz yaka mühendislik/ofis, en az 2 tanesi "deneyimYok": true vasıfsız, 1 tanesi şoför veya CNC/kaynak olsun).
- "source" alanı yalnızca şunlardan biri olabilir: "Kariyer.net", "İŞKUR", "İşin Olsun", "sahibinden", "ASO 1. OSB".
- "regionFilter" alanı yalnızca şunlardan biri olabilir: "Sincan OSB", "Sincan", "Başkent OSB", "Malıköy", "ASO-2", "Alcı OSB".
- "categories" öğeleri yalnızca şunlardan biri olabilir: "vasifsiz", "sofor", "cnc", "kaynak", "uretim", "depo", "elektrik", "muhendis", "vardiyali", "ofis", "beyaz-yaka".`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const text = response.text ?? '';
    const parsed = extractJsonBlock(text) as {
      goldGram?: unknown;
      jobs?: unknown;
    } | null;

    const groundingChunks =
      response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const groundingSources: GroundingLink[] = [];
    const seenUris = new Set<string>();

    for (const chunk of groundingChunks) {
      const web = chunk?.web;
      if (web && isSafeHttpUrl(web.uri) && !seenUris.has(web.uri)) {
        seenUris.add(web.uri);
        groundingSources.push({
          title:
            typeof web.title === 'string' && web.title.trim().length > 0
              ? web.title.trim().slice(0, 72)
              : new URL(web.uri).hostname,
          uri: web.uri,
        });
      }
      if (groundingSources.length >= 6) break;
    }

    const goldGram =
      typeof parsed?.goldGram === 'string' &&
      /\d/.test(parsed.goldGram) &&
      parsed.goldGram.length <= 24
        ? parsed.goldGram.trim()
        : null;

    const freshJobs = sanitizeDailyJobs(parsed?.jobs, dateKey);

    return {
      freshJobs,
      goldGram,
      groundingSources,
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası';
    console.error('[daily-bulletin] Gemini daily job refresh failed:', message);
    return {
      freshJobs: [],
      goldGram: null,
      groundingSources: [],
      error: formatGeminiErrorTurkish(message),
    };
  }
}

let bulletinCache: DailyBulletinPayload = loadCacheFromDisk();
let refreshPromise: Promise<DailyBulletinPayload> | null = null;
let lastManualRefreshMs = 0;

async function runDailyUpdate(
  trigger: 'auto' | 'manual'
): Promise<DailyBulletinPayload> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const { dateKey } = getIstanbulDateParts();
    const [weatherRes, usdRes, geminiRes, rssNewsRes] = await Promise.all([
      fetchSincanWeather(),
      fetchLiveUsdTry(),
      fetchGeminiDailyJobsAndGold(dateKey),
      fetchLiveSincanOsbNewsRss(),
    ]);

    const liveGoldSpot =
      geminiRes.goldGram ??
      (await fetchLiveGoldGramTry(usdRes?.numeric ?? null));

    const nextCache: DailyBulletinPayload = {
      bulletinDate: dateKey,
      lastUpdatedAt: new Date().toISOString(),
      nextAutoUpdateAt: computeNextAutoUpdateIso(),
      autoScheduleLabel: 'Her gün 08:00 (TSİ)',
      updateTrigger: trigger,
      weather: weatherRes ?? bulletinCache.weather,
      market: {
        usdRate: usdRes?.formatted ?? bulletinCache.market.usdRate,
        goldGram: liveGoldSpot ?? bulletinCache.market.goldGram,
        liveUsd: usdRes !== null ? true : bulletinCache.market.liveUsd,
        liveGold:
          liveGoldSpot !== null ? true : bulletinCache.market.liveGold,
      },
      freshJobs:
        geminiRes.freshJobs.length > 0
          ? geminiRes.freshJobs
          : bulletinCache.freshJobs,
      newsItems:
        rssNewsRes.length > 0 ? rssNewsRes : bulletinCache.newsItems,
      groundingSources:
        geminiRes.groundingSources.length > 0
          ? geminiRes.groundingSources
          : bulletinCache.groundingSources,
      jobRefreshError: geminiRes.error,
    };

    bulletinCache = nextCache;
    saveCacheToDisk(nextCache);
    return nextCache;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

function startDailyScheduler(): void {
  const checkAndTrigger = () => {
    const { dateKey, hour } = getIstanbulDateParts();
    const isStaleDay = bulletinCache.bulletinDate !== dateKey;
    const isInitialEmpty = !bulletinCache.lastUpdatedAt;

    if (isInitialEmpty || (isStaleDay && hour >= DAILY_UPDATE_HOUR_ISTANBUL)) {
      console.log(
        `[daily-bulletin] Running scheduled daily update for ${dateKey}...`
      );
      void runDailyUpdate('auto');
    }
  };

  // Non-blocking boot check shortly after startup
  setTimeout(checkAndTrigger, 1500);
  setInterval(checkAndTrigger, SCHEDULER_CHECK_INTERVAL_MS);
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/bulletin', (_req, res) => {
    const payload: DailyBulletinPayload = {
      ...bulletinCache,
      nextAutoUpdateAt: computeNextAutoUpdateIso(),
    };
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ...payload,
      isRefreshing: refreshPromise !== null,
    });
  });

  app.post('/api/bulletin/refresh', async (_req, res) => {
    if (refreshPromise) {
      res.status(202).json({
        ...bulletinCache,
        nextAutoUpdateAt: computeNextAutoUpdateIso(),
        isRefreshing: true,
        message: 'Günlük bülten güncellemesi şu anda devam ediyor.',
      });
      return;
    }

    const now = Date.now();
    const elapsed = now - lastManualRefreshMs;
    if (elapsed < MANUAL_REFRESH_COOLDOWN_MS) {
      const waitSeconds = Math.ceil(
        (MANUAL_REFRESH_COOLDOWN_MS - elapsed) / 1000
      );
      res.status(429).json({
        ...bulletinCache,
        nextAutoUpdateAt: computeNextAutoUpdateIso(),
        isRefreshing: false,
        error: `Yeni güncelleme için lütfen ${waitSeconds} saniye bekleyin.`,
      });
      return;
    }

    lastManualRefreshMs = now;
    const updated = await runDailyUpdate('manual');
    res.json({
      ...updated,
      isRefreshing: false,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        index: false,
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`[sincan-osb-is] Server listening on http://${HOST}:${PORT}`);
    startDailyScheduler();
  });
}

createServer().catch((err) => {
  console.error('[sincan-osb-is] Fatal startup error:', err);
  process.exit(1);
});
