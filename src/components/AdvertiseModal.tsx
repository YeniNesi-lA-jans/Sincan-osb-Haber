import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { SPONSOR_CONTACT } from '../data/listings';
import { AD_PACKAGES, type AdPackageId } from './AdvertiseSection';

interface AdvertiseModalProps {
  selectedPackage: AdPackageId | null;
  onClose: () => void;
  onFeedback: (msg: string) => void;
}

const PACKAGE_LABELS: Record<AdPackageId, string> = {
  'ust-vitrin': 'Üst Vitrin Sponsorluğu',
  'ilan-arasi': 'İlan Arası Native Banner',
  'one-cikan-ilan': 'Öne Çıkan Fabrika & İK İlanı',
  'ozel-paket': 'Özel Kurumsal Paket',
};

const SECTORS = [
  'Restoran / Yemek / Catering',
  'Fabrika / İK / Personel Alımı',
  'Servis & Lojistik Taşımacılık',
  'İSG / İş Elbisesi / Tedarik',
  'Eğitim / SRC / Mesleki Kurs',
  'Diğer Yerel İşletme',
];

export function AdvertiseModal({
  selectedPackage,
  onClose,
  onFeedback,
}: AdvertiseModalProps) {
  const [pkg, setPkg] = useState<AdPackageId>(selectedPackage ?? 'ust-vitrin');
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [sector, setSector] = useState(SECTORS[0]);
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!selectedPackage) return;
    setPkg(selectedPackage);
    setSubmitted(false);
    setFormError(null);
  }, [selectedPackage]);

  useEffect(() => {
    if (!selectedPackage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedPackage, onClose]);

  const inquirySummary = useMemo(() => {
    const lines = [
      'Merhaba, Sincan OSB İş portalında reklam/sponsorluk bilgisi almak istiyorum:',
      '',
      `Paket: ${PACKAGE_LABELS[pkg]}`,
      `Firma: ${companyName.trim() || 'Belirtilmedi'}`,
      `Yetkili: ${contactName.trim() || 'Belirtilmedi'}`,
      `Telefon: ${phone.trim() || 'Belirtilmedi'}`,
      `Sektör: ${sector}`,
    ];
    if (notes.trim()) {
      lines.push(`Not: ${notes.trim()}`);
    }
    return lines.join('\n');
  }, [pkg, companyName, contactName, phone, sector, notes]);

  const whatsappHref = `https://wa.me/${SPONSOR_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    inquirySummary
  )}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    if (companyName.trim().length < 2) {
      setFormError('Lütfen firma veya marka adınızı yazınız.');
      return;
    }
    if (contactName.trim().length < 2) {
      setFormError('Lütfen yetkili ad ve soyadını yazınız.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setFormError('Lütfen geçerli bir telefon veya WhatsApp numarası giriniz.');
      return;
    }
    setFormError(null);
    setSubmitted(true);
    onFeedback('Reklam talebiniz hazırlandı. WhatsApp ile hemen iletebilirsiniz.');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(inquirySummary);
      onFeedback('Reklam talep özeti panoya kopyalandı.');
    } catch {
      onFeedback('Özet hazır, doğrudan WhatsApp bağlantısını kullanabilirsiniz.');
    }
  };

  if (!selectedPackage) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="advertise-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-xl max-h-[92vh] rounded-2xl bg-white border border-slate-200 flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-5 bg-[#0F172A] text-white flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-orange-400 tracking-wide">
              Sincan OSB İş · Reklam &amp; Sponsorluk
            </p>
            <h2
              id="advertise-modal-title"
              className="mt-1 text-xl sm:text-2xl font-bold tracking-tight"
            >
              Reklam Alanı Rezervasyon &amp; Teklif
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Reklam penceresini kapat"
            className="min-w-[40px] min-h-[40px] -mt-1 -mr-2 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6">
          {submitted ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Reklam talebiniz hazırlandı
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    Aşağıdaki özetle WhatsApp üzerinden doğrudan reklam
                    ekibimize ulaşabilir veya özeti kopyalayarak e-posta ile
                    iletebilirsiniz.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 font-mono text-xs text-slate-700 whitespace-pre-line leading-relaxed">
                {inquirySummary}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp ile Gönder</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="min-h-[44px] px-4 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Özeti Kopyala</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                ← Bilgileri düzenle
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  İlgilendiğiniz Reklam Alanı
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    ...AD_PACKAGES.map((p) => ({ id: p.id, label: p.title })),
                    { id: 'ozel-paket' as const, label: 'Özel Kurumsal Paket' },
                  ].map((option) => {
                    const active = pkg === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setPkg(option.id)}
                        className={`min-h-[42px] px-3.5 py-2 rounded-xl text-left text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ad-company"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Firma / Marka Adı *
                  </label>
                  <input
                    id="ad-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ör. Başkent Yemek / ABC Makina"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ad-contact"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Yetkili Ad Soyad *
                  </label>
                  <input
                    id="ad-contact"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Adınız ve soyadınız"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="ad-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Telefon / WhatsApp *
                  </label>
                  <input
                    id="ad-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ad-sector"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Faaliyet Alanı
                  </label>
                  <select
                    id="ad-sector"
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-slate-900 cursor-pointer"
                  >
                    {SECTORS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ad-notes"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kampanya veya Yayın Süresi Notu (İsteğe bağlı)
                </label>
                <textarea
                  id="ad-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ör. 1 aylık ilan arası banner + WhatsApp yönlendirmesi düşünüyoruz..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-900 resize-none"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
                >
                  {formError}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Aynı gün içinde yayın takvimi ve fiyat bilgisi paylaşılır.
                </p>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Teklif Talebi Oluştur</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
