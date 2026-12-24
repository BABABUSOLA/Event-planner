import { ArrowRight, Trash2 } from 'lucide-react';
import { PARTY_TYPES, THEME_META } from '../data/catalog';
import type { DietaryPreferences, PartyPlan, PartyTheme, PartyType } from '../types/party';
import { formatMoney, parseSpecialRequests } from '../utils/agentEngine';

interface DefineEventViewProps {
  plan: PartyPlan;
  canDeletePlan: boolean;
  onUpdatePlan: (patch: Partial<PartyPlan>) => void;
  onGenerateAndReview: () => void;
  onDeletePlan: () => void;
}

const DIETARY_OPTIONS: Array<{ key: keyof DietaryPreferences; label: string; hint: string }> = [
  { key: 'vegetarian', label: 'Vegetarian', hint: 'Plant-forward entrées & starters' },
  { key: 'vegan', label: 'Vegan', hint: '100% plant-based food & snacks' },
  { key: 'glutenFree', label: 'Gluten-Free', hint: 'Avoid standard wheat breads' },
  { key: 'dairyFree', label: 'Dairy-Free', hint: 'Skip cheese & butter boards' },
  { key: 'nonAlcoholic', label: 'Zero-Proof Drinks', hint: 'Mocktails, lemonade & sparkling water' },
];

const REQUEST_SUGGESTIONS = [
  'Include vegan desserts and gluten-free snacks',
  'Warm outdoor string lights and eucalyptus',
  'Zero-proof mocktails with citrus garnish',
  'Budget-first essentials with eco plates',
];

export function DefineEventView({
  plan,
  canDeletePlan,
  onUpdatePlan,
  onGenerateAndReview,
  onDeletePlan,
}: DefineEventViewProps) {
  const parsed = parseSpecialRequests(plan.specialRequests || '');
  const perGuestBudget = plan.guestCount > 0 ? plan.budgetCap / plan.guestCount : 0;

  const handleSelectPartyType = (typeId: PartyType) => {
    const meta = PARTY_TYPES.find((p) => p.id === typeId);
    if (!meta) return;
    onUpdatePlan({
      partyType: typeId,
      theme: meta.defaultTheme,
      guestCount: meta.defaultGuests,
      kidsCount: meta.defaultKids,
      durationHours: meta.defaultDuration,
      budgetCap: meta.defaultBudgetPerGuest * meta.defaultGuests,
      dietary: {
        ...plan.dietary,
        nonAlcoholic: typeId === 'kids-party' ? true : plan.dietary.nonAlcoholic,
      },
    });
  };

  const toggleDiet = (key: keyof DietaryPreferences) => {
    onUpdatePlan({
      dietary: {
        ...plan.dietary,
        [key]: !plan.dietary[key],
      },
    });
  };

  const appendSuggestion = (phrase: string) => {
    const current = (plan.specialRequests || '').trim();
    if (current.toLowerCase().includes(phrase.toLowerCase())) return;
    onUpdatePlan({
      specialRequests: current ? `${current}. ${phrase}` : phrase,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-[#5A6577] mb-1">Step 1 of 3</div>
          <h1 className="font-display text-3xl font-semibold text-[#14181F]">
            Define Your Event
          </h1>
          <p className="text-sm text-[#5A6577] mt-1">
            Tell CymbalMart your party type, theme, budget, guest count, and any special requests.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerateAndReview}
          className="h-10 px-5 inline-flex items-center gap-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Generate List & Review
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Party Type Selector */}
      <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-4">
        <div className="border-b border-[#E4E7EB] pb-3">
          <h2 className="font-display text-lg font-semibold text-[#14181F]">Party Type</h2>
          <p className="text-xs text-[#5A6577] mt-0.5">
            Selecting a type sets helpful defaults for guest count, theme, and budget — you can adjust everything below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {PARTY_TYPES.map((type) => {
            const active = plan.partyType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => handleSelectPartyType(type.id)}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0F5C4D] bg-[#EEF5F3]'
                    : 'border-[#E4E7EB] bg-white hover:bg-[#F8F9FA]'
                }`}
              >
                <div className="text-sm font-semibold text-[#14181F]">{type.label}</div>
                <p className="text-xs text-[#5A6577] mt-1 leading-relaxed">{type.description}</p>
                <div className="text-[11px] font-mono tabular-nums text-[#5A6577] mt-2">
                  ~{type.defaultGuests} guests · {formatMoney(type.defaultBudgetPerGuest)}/guest
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Basics & Theme */}
      <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[#14181F] border-b border-[#E4E7EB] pb-3">
          Theme & Schedule
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Event Name</label>
            <input
              type="text"
              value={plan.name}
              onChange={(e) => onUpdatePlan({ name: e.target.value })}
              placeholder="e.g., Maya's 30th Rooftop Dinner"
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Event Theme</label>
            <select
              value={plan.theme}
              onChange={(e) => onUpdatePlan({ theme: e.target.value as PartyTheme })}
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F] cursor-pointer"
            >
              {Object.entries(THEME_META).map(([id, meta]) => (
                <option key={id} value={id}>
                  {meta.label} — {meta.subtitle}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Venue / Location</label>
            <input
              type="text"
              value={plan.venue}
              onChange={(e) => onUpdatePlan({ venue: e.target.value })}
              placeholder="Home backyard, rooftop, park..."
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Event Date</label>
            <input
              type="date"
              value={plan.eventDate}
              onChange={(e) => onUpdatePlan({ eventDate: e.target.value })}
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F]"
            />
          </div>
        </div>
      </section>

      {/* Budget & Guest Count */}
      <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E4E7EB] pb-3">
          <h2 className="font-display text-lg font-semibold text-[#14181F]">
            Budget & Guest Count
          </h2>
          <span className="font-mono text-xs tabular-nums text-[#0F5C4D] font-medium">
            {formatMoney(perGuestBudget)} per guest target
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-medium text-[#5A6577]">Total Guests</label>
              <span className="font-mono font-medium tabular-nums text-[#14181F]">
                {plan.guestCount}
              </span>
            </div>
            <input
              type="range"
              min="4"
              max="80"
              value={plan.guestCount}
              onChange={(e) => {
                const next = Number(e.target.value);
                onUpdatePlan({
                  guestCount: next,
                  kidsCount: Math.min(plan.kidsCount, next),
                });
              }}
              className="w-full accent-[#0F5C4D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#5A6577] tabular-nums">
              <span>4</span>
              <span>80</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-medium text-[#5A6577]">Kids Included</label>
              <span className="font-mono font-medium tabular-nums text-[#14181F]">
                {plan.kidsCount}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max={plan.guestCount}
              value={plan.kidsCount}
              onChange={(e) => onUpdatePlan({ kidsCount: Number(e.target.value) })}
              className="w-full accent-[#0F5C4D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#5A6577] tabular-nums">
              <span>0</span>
              <span>{plan.guestCount}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <label className="font-medium text-[#5A6577]">Duration</label>
              <span className="font-mono font-medium tabular-nums text-[#14181F]">
                {plan.durationHours} hours
              </span>
            </div>
            <input
              type="range"
              min="2"
              max="8"
              value={plan.durationHours}
              onChange={(e) => onUpdatePlan({ durationHours: Number(e.target.value) })}
              className="w-full accent-[#0F5C4D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#5A6577] tabular-nums">
              <span>2h</span>
              <span>8h</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E4E7EB] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label className="text-xs font-medium text-[#5A6577]">Total Budget Cap ($)</label>
            <input
              type="number"
              min="50"
              step="10"
              value={plan.budgetCap}
              onChange={(e) =>
                onUpdatePlan({ budgetCap: Math.max(50, Number(e.target.value) || 50) })
              }
              className="w-32 h-9 px-3 text-right font-mono text-sm tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-md"
            />
          </div>
          <input
            type="range"
            min="100"
            max="2500"
            step="10"
            value={Math.min(2500, plan.budgetCap)}
            onChange={(e) => onUpdatePlan({ budgetCap: Number(e.target.value) })}
            className="w-full accent-[#0F5C4D] cursor-pointer"
          />
        </div>
      </section>

      {/* Special Requests & Dietary Constraints */}
      <section className="bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-5">
        <div className="border-b border-[#E4E7EB] pb-3">
          <h2 className="font-display text-lg font-semibold text-[#14181F]">
            Special Requests & Dietary Rules
          </h2>
          <p className="text-xs text-[#5A6577] mt-0.5">
            Describe allergies, vibe, or must-have items. Our local agent parses your notes automatically.
          </p>
        </div>

        <div className="space-y-3">
          <textarea
            rows={3}
            value={plan.specialRequests}
            onChange={(e) => onUpdatePlan({ specialRequests: e.target.value })}
            placeholder="Example: Nut-free desserts, warm outdoor string lights, zero-proof mocktails, and compostable plates..."
            className="w-full p-3.5 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg text-[#14181F] placeholder:text-[#5A6577]/80 resize-y"
          />

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#5A6577]">Quick add:</span>
            {REQUEST_SUGGESTIONS.map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => appendSuggestion(phrase)}
                className="px-2.5 py-1 rounded-md bg-[#F0F2F5] hover:bg-[#E4E7EB] text-[#14181F] transition-colors cursor-pointer"
              >
                + {phrase}
              </button>
            ))}
          </div>

          {parsed.summaryNotes.length > 0 && (
            <div className="pt-2 text-xs text-[#0F5C4D] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium">Detected constraints:</span>
              {parsed.summaryNotes.map((note, idx) => (
                <span key={note} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{note}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[#E4E7EB] divide-y divide-[#E4E7EB]">
          {DIETARY_OPTIONS.map(({ key, label, hint }) => {
            const active = plan.dietary[key];
            return (
              <div key={key} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[#14181F]">{label}</div>
                  <div className="text-xs text-[#5A6577]">{hint}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => toggleDiet(key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                    active ? 'bg-[#0F5C4D]' : 'bg-[#CBD2D9]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}

          <div className="py-3 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#14181F]">Prefer Eco-Friendly Supplies</div>
              <div className="text-xs text-[#5A6577]">
                Prioritize compostable bamboo plates, wood cutlery, and sorting bins
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={plan.preferEco}
              onClick={() => onUpdatePlan({ preferEco: !plan.preferEco })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                plan.preferEco ? 'bg-[#0F5C4D]' : 'bg-[#CBD2D9]'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  plan.preferEco ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Primary Action */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {canDeletePlan ? (
          <button
            type="button"
            onClick={onDeletePlan}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Event Plan
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={onGenerateAndReview}
          className="h-11 px-6 inline-flex items-center gap-2 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
        >
          Generate Curated CymbalMart List
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
