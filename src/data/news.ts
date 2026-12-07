export type NewsCategoryId =
  | 'all'
  | 'yatirim'
  | 'enerji'
  | 'ulasim'
  | 'istihdam'
  | 'canli';

export interface OsbNewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedLabel: string;
  category: Exclude<NewsCategoryId, 'all'>;
  categoryLabel: string;
  region: string;
  isLiveRss?: boolean;
}

export const NEWS_CATEGORIES: { id: NewsCategoryId; label: string }[] = [
  { id: 'all', label: 'Tümü' },
  { id: 'canli', label: 'Web Akışı' },
  { id: 'yatirim', label: 'Yatırım & Sanayi' },
  { id: 'enerji', label: 'Enerji & Altyapı' },
  { id: 'ulasim', label: 'Ulaşım & Duyuru' },
  { id: 'istihdam', label: 'İstihdam & Eğitim' },
];

export const BASELINE_OSB_NEWS: OsbNewsItem[] = [
  {
    id: 'news-osbuk-odul',
    title: 'ASO 1. OSB, OSBÜK "En Çok Katkı Veren OSB" Kategorisinde Ödüllendirildi',
    summary:
      'OSBÜK OSB Yıldızları Araştırmasında Sincan ASO 1. OSB, üretim hacmi, istihdam, kadın istihdamı ve Ar-Ge performansıyla Türkiye genelinde öne çıkan sanayi bölgeleri arasında ödül aldı.',
    source: 'Gazete Ankara / OSBÜK',
    url: 'https://www.aosb.org.tr',
    publishedLabel: 'Güncel Duyuru',
    category: 'yatirim',
    categoryLabel: 'Yatırım & Sanayi',
    region: 'Sincan 1. OSB',
  },
  {
    id: 'news-ges-enerji',
    title: 'Sincan OSB’de 9.565 kWp Güneş Enerji Santrali (GES) ve Yeşil Dönüşüm Hamlesi',
    summary:
      'ASO 1. OSB sürdürülebilir üretim hedefi kapsamında 9.565 kWp kapasiteli GES projesi, Çevresel ve Sosyal Yönetim Planı ve 2026 elektrik dağıtım tarifesi katılımcılarla paylaşıldı.',
    source: 'ASO 1. OSB',
    url: 'https://www.aosb.org.tr',
    publishedLabel: 'Enerji Duyurusu',
    category: 'enerji',
    categoryLabel: 'Enerji & Altyapı',
    region: 'Sincan 1. OSB',
  },
  {
    id: 'news-sincan-temelli-yol',
    title: 'Sincan–Temelli Yolu ve ASO 1. OSB Bulvarlarında Altyapı İyileştirme Çalışmaları',
    summary:
      'Ağır vasıta trafiğini rahatlatmak amacıyla Sincan–Temelli bağlantı yolları ile Türkmenistan ve Büyük Hun Caddesi kesişimlerinde yağmur suyu ve yol düzenleme ihaleleri duyuruldu.',
    source: 'ASO 1. OSB',
    url: 'https://www.aosb.org.tr',
    publishedLabel: 'Altyapı',
    category: 'ulasim',
    categoryLabel: 'Ulaşım & Duyuru',
    region: 'Sincan OSB',
  },
  {
    id: 'news-baskent-osb-hizmet',
    title: 'Başkent OSB’de III. Etap Yol Çalışmaları, Eczane ve Noterlik Hizmetleri',
    summary:
      'Sincan Malıköy hattındaki Başkent OSB yönetimi; III. Etap yol ve içme suyu iletim hattı projelerinin yanı sıra çalışanların günlük ihtiyacına yönelik eczane ve noterlik hizmetlerini duyurdu.',
    source: 'Başkent OSB',
    url: 'https://www.baskentosb.org',
    publishedLabel: 'Bölge Duyurusu',
    category: 'ulasim',
    categoryLabel: 'Ulaşım & Duyuru',
    region: 'Başkent OSB',
  },
  {
    id: 'news-anadolu-osb-ulasim',
    title: 'Anadolu OSB (Malıköy) EGO Otobüs, TCDD Tren Seferleri ve MEYDİP Arsa Tahsisleri',
    summary:
      'Anadolu OSB çalışanları için güncellenen EGO ve TCDD bölgesel tren ulaşım saatleri ile TEİAŞ Temelli Trafo Merkezi planlı bakım bilgilendirmeleri ve sanayi parseli tahsis duyuruları yayımlandı.',
    source: 'Anadolu OSB',
    url: 'https://www.anadoluosb.org.tr',
    publishedLabel: 'Ulaşım & Bakım',
    category: 'ulasim',
    categoryLabel: 'Ulaşım & Duyuru',
    region: 'Malıköy',
  },
  {
    id: 'news-aso-istihdam-protokol',
    title: 'ASO Teknik Koleji, ASO METES ve İŞKUR Nitelikli İstihdam Protokolleri',
    summary:
      'Sincan OSB’deki fabrikaların CNC, kaynak, elektrik ve bakım personeli ihtiyacını karşılamak üzere ASO METES mesleki eğitim merkezleri ile İŞKUR destekli kapsayıcı istihdam programları sürüyor.',
    source: 'ASO 1. OSB · Eleman Sistemi',
    url: 'https://www.aso1osbeleman.com',
    publishedLabel: 'İstihdam',
    category: 'istihdam',
    categoryLabel: 'İstihdam & Eğitim',
    region: 'Sincan 1. OSB',
  },
  {
    id: 'news-skdm-ihracat',
    title: 'Ankara Sanayisinde 20 Milyar Dolar İhracat Eşiği ve SKDM Yeşil Mutabakat Uyum Toplantıları',
    summary:
      'ASO yönetimi, Ankara ihracatının 20 milyar doları aştığını açıklarken ihracatçı OSB firmaları için AB ve Birleşik Krallık Sınırda Karbon Düzenleme Mekanizması (SKDM) mentörlük desteklerini başlattı.',
    source: 'Ankara Sanayi Odası',
    url: 'https://www.aso.org.tr',
    publishedLabel: 'Sanayi & İhracat',
    category: 'yatirim',
    categoryLabel: 'Yatırım & Sanayi',
    region: 'Ankara · Sincan OSB',
  },
  {
    id: 'news-teias-bakim',
    title: 'OSB Fabrikalarına Planlı Şebeke Testi ve Enerji Kesintisi Takip Uyarısı',
    summary:
      'TEİAŞ ve OSB bölge müdürlükleri koordinasyonunda yürütülen trafo merkezi bakım ve şebeke iyileştirme takviminin vardiya planlaması öncesi ilgili OSB duyuru panolarından takip edilmesi öneriliyor.',
    source: 'Anadolu OSB / ASO 1. OSB',
    url: 'https://www.anadoluosb.org.tr',
    publishedLabel: 'Enerji Takvimi',
    category: 'enerji',
    categoryLabel: 'Enerji & Altyapı',
    region: 'Sincan · Malıköy',
  },
];
