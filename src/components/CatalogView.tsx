import { useMemo, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import { CATALOG, CATEGORIES, CATEGORY_MAP, recommendedQuantityForItem } from '../data/catalog';
import type { CatalogItem, CategoryId, PartyPlan, PriceTier } from '../types/party';
import { formatMoney } from '../utils/agentEngine';
import { ItemMedia } from './ItemMedia';

interface CatalogViewProps {
  plan: PartyPlan;
  onAddItem: (item: CatalogItem, qty: number) => void;
  onUpdateQty: (itemId: string, qty: number) => void;
}

type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'name';

export function CatalogView({ plan, onAddItem, onUpdateQty }: CatalogViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | CategoryId>('all');
  const [tier, setTier] = useState<'all' | PriceTier>('all');
  const [ecoOnly, setEcoOnly] = useState(false);
  const [dietFilter, setDietFilter] = useState<'all' | 'vegan' | 'vegetarian' | 'gluten-free' | 'non-alcoholic'>('all');
  const [sort, setSort] = useState<SortOption>('recommended');

  const qtyById = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of plan.items) map.set(item.id, item.quantity);
    return map;
  }, [plan.items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CATALOG.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (tier !== 'all' && item.tier !== tier) return false;
      if (ecoOnly && !item.ecoFriendly) return false;
      if (dietFilter !== 'all' && !item.dietary.includes(dietFilter)) return false;
      if (q) {
        const haystack = `${item.name} ${item.vendor} ${item.description} ${item.keywords.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price;
      if (sort === 'price-desc') return b.price - a.price;
      if (sort === 'name') return a.name.localeCompare(b.name);
      const score = (i: CatalogItem) =>
        (i.themes.includes(plan.theme) ? 4 : 0) +
        (plan.preferEco && i.ecoFriendly ? 2 : 0) +
        (i.essential ? 2 : 0);
      return score(b) - score(a);
    });
  }, [search, category, tier, ecoOnly, dietFilter, sort, plan.theme, plan.preferEco]);

  const clearFilters = () => {
    setSearch('');
    setCategory('all');
    setTier('all');
    setEcoOnly(false);
    setDietFilter('all');
  };

  const hasActiveFilters = search || category !== 'all' || tier !== 'all' || ecoOnly || dietFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#14181F]">
            CymbalMart Party Catalog
          </h1>
          <p className="text-sm text-[#5A6577] mt-1">
            Built-in assortment of {CATALOG.length} curated items scaled automatically for {plan.guestCount} guests.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5A6577] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search catalog items or vendors..."
            className="w-full h-10 pl-10 pr-9 text-sm bg-white border border-[#E4E7EB] rounded-lg text-[#14181F] placeholder:text-[#5A6577]/80"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A6577] hover:text-[#14181F] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Bar + Secondary Filters */}
      <div className="bg-white border border-[#E4E7EB] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'all'
                ? 'bg-[#0F5C4D] text-white'
                : 'text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F]'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat.id
                  ? 'bg-[#0F5C4D] text-white'
                  : 'text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F]'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E4E7EB]">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <select
              value={dietFilter}
              onChange={(e) => setDietFilter(e.target.value as typeof dietFilter)}
              className="h-8 px-2.5 bg-[#F8F9FA] border border-[#E4E7EB] rounded-md text-[#14181F] cursor-pointer"
              aria-label="Dietary filter"
            >
              <option value="all">All Dietary Options</option>
              <option value="vegan">Vegan</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="gluten-free">Gluten-Free</option>
              <option value="non-alcoholic">Non-Alcoholic</option>
            </select>

            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as typeof tier)}
              className="h-8 px-2.5 bg-[#F8F9FA] border border-[#E4E7EB] rounded-md text-[#14181F] cursor-pointer"
              aria-label="Price tier filter"
            >
              <option value="all">All Price Tiers</option>
              <option value="value">Value</option>
              <option value="standard">Standard</option>
              <option value="premium">Premium</option>
            </select>

            <button
              type="button"
              onClick={() => setEcoOnly((prev) => !prev)}
              className={`h-8 px-3 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ecoOnly
                  ? 'bg-[#EEF5F3] border-[#0F5C4D]/40 text-[#0F5C4D]'
                  : 'bg-[#F8F9FA] border-[#E4E7EB] text-[#5A6577] hover:text-[#14181F]'
              }`}
            >
              Eco-Friendly Only
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-medium text-[#0F5C4D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-[#5A6577] tabular-nums">{filtered.length} items</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="h-8 px-2.5 bg-[#F8F9FA] border border-[#E4E7EB] rounded-md text-[#14181F] cursor-pointer"
              aria-label="Sort catalog"
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#E4E7EB] rounded-xl p-12 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-[#14181F]">No items match those filters</h3>
          <p className="text-sm text-[#5A6577]">
            Try broadening your search or resetting dietary and price tier filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const currentQty = qtyById.get(item.id) || 0;
            const recQty = recommendedQuantityForItem(item, plan.guestCount, plan.kidsCount);
            const metaLine = [
              CATEGORY_MAP[item.category].shortLabel,
              item.vendor,
              item.ecoFriendly ? 'Eco' : null,
              item.dietary.includes('vegan')
                ? 'Vegan'
                : item.dietary.includes('vegetarian')
                  ? 'Vegetarian'
                  : item.dietary.includes('non-alcoholic')
                    ? 'Zero-proof'
                    : null,
            ].filter(Boolean);

            return (
              <article
                key={item.id}
                className="bg-white border border-[#E4E7EB] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F0F2F5]">
                  <ItemMedia
                    src={item.image}
                    alt={item.name}
                    category={item.category}
                    className="h-full w-full"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#5A6577]">
                      {metaLine.map((part, i) => (
                        <span key={part} className="inline-flex items-center gap-1.5">
                          {i > 0 && <span aria-hidden="true">·</span>}
                          <span>{part}</span>
                        </span>
                      ))}
                    </div>

                    <h3 className="text-[15px] font-semibold text-[#14181F] leading-snug">
                      {item.name}
                    </h3>

                    <p className="text-xs leading-relaxed text-[#5A6577] line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E4E7EB] flex items-end justify-between gap-3">
                    <div>
                      <div className="font-mono text-base font-medium tabular-nums text-[#14181F]">
                        {formatMoney(item.price)}
                      </div>
                      <div className="text-[11px] text-[#5A6577] tabular-nums">
                        {item.unitLabel} · Rec: {recQty}
                      </div>
                    </div>

                    {currentQty > 0 ? (
                      <div className="inline-flex items-center border border-[#E4E7EB] rounded-lg bg-[#F8F9FA]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, currentQty - 1)}
                          className="h-9 w-9 inline-flex items-center justify-center text-[#14181F] hover:bg-[#ECEFF3] rounded-l-lg transition-colors cursor-pointer"
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-medium tabular-nums text-[#14181F]">
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, currentQty + 1)}
                          className="h-9 w-9 inline-flex items-center justify-center text-[#14181F] hover:bg-[#ECEFF3] rounded-r-lg transition-colors cursor-pointer"
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddItem(item, recQty)}
                        className="h-9 px-3.5 inline-flex items-center gap-1.5 text-xs font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add {recQty > 1 ? `(${recQty})` : ''}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
