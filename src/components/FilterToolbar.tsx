import { Bookmark, RotateCcw, Search, X } from 'lucide-react';
import {
  CATEGORY_DEFINITIONS,
  REGION_OPTIONS,
  type JobCategoryId,
} from '../data/listings';

interface FilterToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: JobCategoryId;
  onCategoryChange: (category: JobCategoryId) => void;
  selectedRegion: string;
  onRegionChange: (region: string) => void;
  onlyNoExperience: boolean;
  onToggleNoExperience: () => void;
  showSavedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  categoryCounts: Record<JobCategoryId, number>;
  filteredCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

export function FilterToolbar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedRegion,
  onRegionChange,
  onlyNoExperience,
  onToggleNoExperience,
  showSavedOnly,
  onToggleSavedOnly,
  savedCount,
  categoryCounts,
  filteredCount,
  hasActiveFilters,
  onResetFilters,
}: FilterToolbarProps) {
  return (
    <section
      id="kategoriler"
      aria-label="İlan arama ve filtreleme"
      className="bg-[#F8FAFC] border-b border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Firma, pozisyon, belge veya OSB ara (ör. Astor, CNC, SRC, Malıköy)..."
              aria-label="İlanlarda ara"
              className="w-full h-11 pl-10 pr-10 rounded-xl bg-white border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-slate-900/5 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Aramayı temizle"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
            <select
              value={selectedRegion}
              onChange={(e) => onRegionChange(e.target.value)}
              aria-label="Bölge seç"
              className="h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-[#0F172A] focus:outline-none focus:border-[#0F172A] cursor-pointer"
            >
              {REGION_OPTIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onToggleNoExperience}
              aria-pressed={onlyNoExperience}
              className={`h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                onlyNoExperience
                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400'
              }`}
            >
              Deneyim Yok
            </button>

            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-pressed={showSavedOnly}
              className={`h-11 px-4 rounded-xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                showSavedOnly
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#0F172A] border-slate-200 hover:border-slate-400'
              }`}
            >
              <Bookmark
                className={`w-4 h-4 ${showSavedOnly ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>Kaydedilenler</span>
              <span className="font-mono text-xs tabular-nums">({savedCount})</span>
            </button>
          </div>
        </div>

        <div
          role="tablist"
          aria-label="İş kategorileri"
          className="category-scroll flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {CATEGORY_DEFINITIONS.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = categoryCounts[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] ${
                  isActive
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-200/90 hover:border-slate-400 hover:text-[#0F172A]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`ml-1.5 font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <p className="font-mono text-xs text-slate-500 tabular-nums">
            <strong className="text-[#0F172A] font-semibold">
              {filteredCount} ilan
            </strong>{' '}
            listeleniyor
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EA580C] hover:text-[#C2410C] cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Filtreleri Temizle</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
