import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  X,
} from 'lucide-react';
import {
  ASSETS,
  SPONSOR_CONTACT,
  SPONSOR_MENU,
} from '../data/listings';
import { ResilientImage } from './ResilientImage';

interface QuickOrderModalProps {
  initialBrand: 'pizza' | 'hamburger' | null;
  onClose: () => void;
  onOrderCopied: (message: string) => void;
}

const NOTE_STORAGE_KEY = 'sincan_osb_order_note';

export function QuickOrderModal({
  initialBrand,
  onClose,
  onOrderCopied,
}: QuickOrderModalProps) {
  const [activeBrand, setActiveBrand] = useState<'pizza' | 'hamburger'>(
    initialBrand ?? 'pizza'
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'pizza-kasar-karisik': 1,
  });
  const [firstOrderDiscount, setFirstOrderDiscount] = useState(true);
  const [selectedArea, setSelectedArea] = useState<string>(
    SPONSOR_CONTACT.deliveryAreas[0]
  );
  const [deliveryNote, setDeliveryNote] = useState<string>(() => {
    try {
      return localStorage.getItem(NOTE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    if (!initialBrand) return;
    setActiveBrand(initialBrand);
    setQuantities((prev) => {
      const hasAny = Object.values(prev).some((q) => q > 0);
      if (hasAny) return prev;
      return initialBrand === 'pizza'
        ? { 'pizza-kasar-karisik': 1 }
        : { 'burger-cift-kofte': 1 };
    });
  }, [initialBrand]);

  useEffect(() => {
    if (!initialBrand) return;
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
  }, [initialBrand, onClose]);

  const handleNoteChange = (val: string) => {
    setDeliveryNote(val);
    try {
      localStorage.setItem(NOTE_STORAGE_KEY, val);
    } catch {
      // Ignore storage quota errors
    }
  };

  const visibleMenu = useMemo(
    () => SPONSOR_MENU.filter((item) => item.brand === activeBrand),
    [activeBrand]
  );

  const selectedItems = useMemo(
    () =>
      SPONSOR_MENU.filter((item) => (quantities[item.id] || 0) > 0).map(
        (item) => ({
          ...item,
          qty: quantities[item.id] || 0,
        })
      ),
    [quantities]
  );

  const totalUnits = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems]
  );

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [selectedItems]
  );

  const discountAmount = firstOrderDiscount ? Math.round(subtotal * 0.05) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const hasFreeSixthEligible =
    totalUnits >= 5 ||
    selectedItems.some(
      (i) => i.id === 'pizza-ekip-5li' || i.id === 'burger-ekip-5li'
    );

  const updateQty = (id: string, delta: number) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const orderText = useMemo(() => {
    const lines = [
      `Merhaba, Sincan OSB İş bülteni üzerinden sipariş vermek istiyorum:`,
      '',
    ];
    if (selectedItems.length === 0) {
      lines.push(
        activeBrand === 'pizza'
          ? "- Bol Kaşarlı Pizza (5'e 1 Bedava kampanyası hakkında bilgi/sipariş)"
          : "- Çift Köfteli Bol Soslu Hamburger (5'e 1 Bedava kampanyası)"
      );
    } else {
      selectedItems.forEach((item) => {
        lines.push(`- ${item.qty}x ${item.name} (${item.price * item.qty} TL)`);
      });
      lines.push('');
      if (firstOrderDiscount && discountAmount > 0) {
        lines.push(`İlk Sipariş %5 İndirimi: -${discountAmount} TL`);
      }
      if (hasFreeSixthEligible) {
        lines.push(`Kampanya: 5'e 1 Bedava hakkı dahil!`);
      }
      lines.push(`Tahmini Toplam: ${finalTotal} TL`);
    }
    lines.push(`Bölge: ${selectedArea}`);
    if (deliveryNote.trim()) {
      lines.push(`Not: ${deliveryNote.trim()}`);
    }
    return lines.join('\n');
  }, [
    activeBrand,
    selectedItems,
    firstOrderDiscount,
    discountAmount,
    hasFreeSixthEligible,
    finalTotal,
    selectedArea,
    deliveryNote,
  ]);

  const whatsappHref = `https://wa.me/${SPONSOR_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    orderText
  )}`;

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
      onOrderCopied('Sipariş özeti panoya kopyalandı.');
    } catch {
      onOrderCopied('Sipariş özeti hazır, WhatsApp ile doğrudan gönderebilirsiniz.');
    }
  };

  if (!initialBrand) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-order-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl max-h-[92vh] rounded-2xl bg-[#F8FAFC] border border-slate-200 flex flex-col overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] text-red-400">
              Sponsor · Hızlı Sipariş Özeti
            </p>
            <h2
              id="quick-order-title"
              className="mt-0.5 text-xl sm:text-2xl font-extrabold tracking-tight"
            >
              {activeBrand === 'pizza'
                ? 'Pizza Time Törekent'
                : 'Hamburger Time'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Sipariş penceresini kapat"
            className="min-w-[40px] min-h-[40px] -mr-2 rounded-xl flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <div className="p-3 bg-white border-b border-slate-200">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100">
              <button
                type="button"
                onClick={() => setActiveBrand('pizza')}
                className={`py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeBrand === 'pizza'
                    ? 'bg-[#DC2626] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0F172A]'
                }`}
              >
                Pizza Time (Kaşarı Akan)
              </button>
              <button
                type="button"
                onClick={() => setActiveBrand('hamburger')}
                className={`py-2.5 px-4 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeBrand === 'hamburger'
                    ? 'bg-[#DC2626] text-white shadow-sm'
                    : 'text-slate-700 hover:text-[#0F172A]'
                }`}
              >
                Hamburger Time (Çift Köfteli)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 bg-white border-b border-slate-200">
            <div className="sm:col-span-5 h-40 sm:h-auto bg-slate-900">
              <ResilientImage
                src={
                  activeBrand === 'pizza'
                    ? ASSETS.pizzaHero
                    : ASSETS.hamburgerHero
                }
                alt={
                  activeBrand === 'pizza'
                    ? 'Pizza Time bol kaşarlı pizza'
                    : 'Hamburger Time çift köfteli burger'
                }
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:col-span-7 p-5 flex flex-col justify-center">
              <p className="text-lg sm:text-xl font-extrabold text-[#DC2626] leading-snug tracking-tight">
                5&apos;e 1 bedava + ilk siparişe %5 indirim
              </p>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {activeBrand === 'pizza'
                  ? 'Kaşarı akan sıcak pizzalar Törekent ve Sincan OSB çevresine hızlı teslimatla kapında.'
                  : 'Vardiya bitti, bol soslu çift köfteli hamburger başlasın. 5 siparişe 6. hamburger bizden.'}
              </p>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-mono text-xs font-semibold text-slate-500">
                  Menü Seçimi
                </h3>
                <span className="font-mono text-xs text-slate-500 tabular-nums">
                  Seçili: {totalUnits} ürün
                </span>
              </div>

              <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white overflow-hidden">
                {visibleMenu.map((item) => {
                  const qty = quantities[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className="p-4 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {item.name}
                          </span>
                          {item.tag && (
                            <span className="font-mono text-[11px] font-semibold text-[#DC2626]">
                              · {item.tag}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 leading-snug">
                          {item.description}
                        </p>
                        <div className="mt-1 font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                          {item.price} TL
                        </div>
                      </div>

                      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 shrink-0 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label={`${item.name} azalt`}
                          className="w-8 h-8 flex items-center justify-center text-[#0F172A] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label={`${item.name} artır`}
                          className="w-8 h-8 flex items-center justify-center text-[#0F172A] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[11px] font-semibold text-slate-500 mb-2">
                  Teslimat Bölgesi
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SPONSOR_CONTACT.deliveryAreas.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        selectedArea === area
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-delivery-note"
                  className="block font-mono text-[11px] font-semibold text-slate-500 mb-2"
                >
                  Adres / Vardiya Notu
                </label>
                <input
                  id="order-delivery-note"
                  type="text"
                  value={deliveryNote}
                  onChange={(e) => handleNoteChange(e.target.value)}
                  placeholder="Ör. 1. OSB giriş kapısı, ketçap-mayonez bol..."
                  className="w-full h-10 px-3.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A]"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2.5">
              <label className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={firstOrderDiscount}
                  onChange={(e) => setFirstOrderDiscount(e.target.checked)}
                  className="w-4 h-4 accent-[#DC2626]"
                />
                <span>İlk siparişim (%5 indirim uygula)</span>
              </label>

              {hasFreeSixthEligible && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#DC2626] pt-1">
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>5&apos;e 1 Bedava kampanya hakkı sipariş notuna eklendi!</span>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-100 flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-xs text-slate-500">
                  {discountAmount > 0
                    ? `Ara Toplam ${subtotal} TL · İndirim -${discountAmount} TL`
                    : 'Tahmini Sipariş Toplamı'}
                </span>
                <span className="text-lg font-bold text-[#0F172A]">
                  {finalTotal > 0 ? `${finalTotal} TL` : 'Menüden seçin'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-white border-t border-slate-200 flex flex-col sm:flex-row gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 h-11 px-4 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>WhatsApp ile Sipariş Ver</span>
          </a>

          <a
            href={SPONSOR_CONTACT.phoneHref}
            className="h-11 px-4 rounded-xl inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#DC2626] hover:bg-[#B91C1C] transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {SPONSOR_CONTACT.phoneDisplay}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCopyOrder}
            className="h-11 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0F172A] bg-slate-100 hover:bg-slate-200 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>Kopyala</span>
          </button>
        </div>
      </div>
    </div>
  );
}
