import { memo } from 'react';
import { ArrowRight, Check } from 'lucide-react';

export type AdPackageId =
  | 'ust-vitrin'
  | 'ilan-arasi'
  | 'one-cikan-ilan'
  | 'ozel-paket';

export interface AdPackageOption {
  id: AdPackageId;
  index: string;
  title: string;
  audience: string;
  description: string;
  deliverables: string[];
  featured?: boolean;
}

export const AD_PACKAGES: AdPackageOption[] = [
  {
    id: 'ust-vitrin',
    index: '01',
    title: 'Üst Vitrin Sponsorluğu',
    audience: 'Restoran, kafe, catering ve yerel tüketim markaları',
    description:
      'Ziyaretçinin siteyi açtığı ilk saniyede gördüğü ana sponsor şeridi ve sayfa içi hızlı sipariş veya teklif yönlendirme penceresi.',
    deliverables: [
      'Açılış ekranında sabit üst sponsor vitrini',
      'Menü, kampanya ve tek tıkla WhatsApp / telefon yönlendirmesi',
      'Mobil ve masaüstünde tam ekran görünürlük',
    ],
    featured: true,
  },
  {
    id: 'ilan-arasi',
    index: '02',
    title: 'İlan Arası Native Banner',
    audience: 'Servis taşımacılığı, İSG, iş elbisesi, yemek ve tedarikçiler',
    description:
      'Mavi yaka ve beyaz yaka iş ilanları arasında her 4 ilanda bir doğal editoryal akışla konumlanan yüksek tıklamalı görsel alanlar.',
    deliverables: [
      'Saha ve Beyaz Yaka akışında tam genişlikli kart',
      'Özel görsel tasarım ve doğrudan aksiyon butonu',
      'Yüksek etkileşimli vardiya giriş-çıkış saatlerinde erişim',
    ],
  },
  {
    id: 'one-cikan-ilan',
    index: '03',
    title: 'Öne Çıkan Fabrika & İK İlanı',
    audience: 'Acil veya toplu personel alımı yapan OSB fabrikaları',
    description:
      'Sincan 1. OSB, Başkent OSB ve Anadolu OSB işletmelerinin acil açık pozisyonlarını bültenin en üstünde sabit olarak öne çıkarma.',
    deliverables: [
      'Kategori ve arama sonuçlarında üst sıra yerleşimi',
      'Doğrudan firma İK hattı veya başvuru linki entegrasyonu',
      'Günlük bülten yenilemesinde kesintisiz yayın',
    ],
  },
];

interface AdvertiseSectionProps {
  totalJobs: number;
  totalNews: number;
  onSelectPackage: (pkg: AdPackageId) => void;
}

export const AdvertiseSection = memo(function AdvertiseSection({
  totalJobs,
  totalNews,
  onSelectPackage,
}: AdvertiseSectionProps) {
  return (
    <section
      id="reklam-ver"
      aria-label="Reklam ve sponsorluk alanları"
      className="bg-[#0F172A] text-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end pb-10 border-b border-white/10">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs font-medium tracking-wider text-orange-400">
              Medya Kiti · Reklam ve Sponsorluk
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.08] text-white text-balance">
              Sincan OSB çalışanlarına ve yöneticilerine doğrudan ulaşın.
            </h2>
            <p className="mt-4 text-base text-slate-300 max-w-2xl leading-relaxed">
              ASO 1. OSB, Başkent OSB, Anadolu OSB (Malıköy), ASO-2 ve Alcı OSB
              hattındaki mavi yaka çalışanlar, şoförler, mühendisler ve İK
              yetkilileri her gün bu bültende buluşuyor. Markanızı tam hedef
              kitlenizin karşısına çıkarın.
            </p>
          </div>

          <div className="lg:col-span-4 flex lg:justify-end">
            <button
              type="button"
              onClick={() => onSelectPackage('ust-vitrin')}
              className="min-h-[48px] px-6 py-3 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:scale-[0.99] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <span>Reklam Teklifi Al</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 py-8 border-b border-white/10">
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              5 OSB
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-300">
              Sincan, Başkent, Anadolu, ASO-2 ve Alcı kapsamı
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              {totalJobs}+ İlan
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-300">
              Mavi yaka saha ve ayrı Beyaz Yaka iş akışı
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
              08:00 TSİ
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-300">
              Her gün otomatik tazelenen haber ({totalNews}) ve kurlar
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
            <div className="font-mono text-2xl sm:text-3xl font-semibold text-orange-400 tabular-nums">
              %100 Yerel
            </div>
            <div className="mt-1 text-xs sm:text-sm text-slate-300">
              Sıfır boşa harcanan gösterim, tam bölgesel hedefleme
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {AD_PACKAGES.map((pkg) => {
            const colSpanClass =
              pkg.id === 'ust-vitrin'
                ? 'lg:col-span-5'
                : pkg.id === 'ilan-arasi'
                  ? 'lg:col-span-7'
                  : 'lg:col-span-12';

            return (
              <div
                key={pkg.id}
                className={`${colSpanClass} rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-colors duration-200 ${
                  pkg.featured
                    ? 'bg-white text-[#0F172A] border-white'
                    : 'bg-white/[0.04] text-white border-white/10 hover:border-white/25'
                }`}
              >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-semibold tracking-wide ${
                      pkg.featured ? 'text-[#EA580C]' : 'text-orange-400'
                    }`}
                  >
                    {pkg.index}. Reklam Formatı
                  </span>
                  <span
                    className={`text-xs ${
                      pkg.featured ? 'text-slate-500' : 'text-slate-400'
                    }`}
                  >
                    {pkg.audience}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {pkg.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      pkg.featured ? 'text-slate-600' : 'text-slate-300'
                    }`}
                  >
                    {pkg.description}
                  </p>
                </div>

                <ul
                  className={`grid grid-cols-1 ${
                    pkg.id === 'one-cikan-ilan' ? 'md:grid-cols-3' : ''
                  } gap-2.5 pt-2`}
                >
                  {pkg.deliverables.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-2.5 text-sm ${
                        pkg.featured ? 'text-slate-700' : 'text-slate-200'
                      }`}
                    >
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          pkg.featured ? 'text-[#EA580C]' : 'text-orange-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-current/10 flex flex-wrap items-center justify-between gap-3">
                <span
                  className={`text-xs font-mono ${
                    pkg.featured ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  Haftalık veya aylık esnek yayın seçenekleri
                </span>
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl inline-flex items-center gap-1.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    pkg.featured
                      ? 'bg-[#0F172A] text-white hover:bg-[#EA580C]'
                      : 'bg-white text-[#0F172A] hover:bg-orange-400 hover:text-[#0F172A]'
                  }`}
                >
                  <span>Bu Alanı Seç</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
