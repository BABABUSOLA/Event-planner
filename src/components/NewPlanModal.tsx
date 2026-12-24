import { useState } from 'react';
import { X } from 'lucide-react';
import {
  buildPlanItems,
  CYMBALMART_STORES,
  FULFILLMENT_WINDOWS,
  PARTY_TYPES,
  THEME_META,
} from '../data/catalog';
import type { PartyPlan, PartyTheme, PartyType } from '../types/party';
import { parseSpecialRequests } from '../utils/agentEngine';

interface NewPlanModalProps {
  open: boolean;
  onClose: () => void;
  onCreatePlan: (plan: PartyPlan) => void;
}

export function NewPlanModal({ open, onClose, onCreatePlan }: NewPlanModalProps) {
  const [name, setName] = useState('');
  const [partyType, setPartyType] = useState<PartyType>('brunch');
  const [venue, setVenue] = useState('');
  const [eventDate, setEventDate] = useState('2027-02-20');
  const [theme, setTheme] = useState<PartyTheme>('garden-brunch');
  const [guestCount, setGuestCount] = useState(14);
  const [budgetCap, setBudgetCap] = useState(400);
  const [specialRequests, setSpecialRequests] = useState('');
  const [preferEco, setPreferEco] = useState(true);

  if (!open) return null;

  const handlePartyTypeChange = (nextType: PartyType) => {
    setPartyType(nextType);
    const meta = PARTY_TYPES.find((p) => p.id === nextType);
    if (meta) {
      setTheme(meta.defaultTheme);
      setGuestCount(meta.defaultGuests);
      setBudgetCap(meta.defaultBudgetPerGuest * meta.defaultGuests);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseSpecialRequests(specialRequests);
    const dietary = {
      vegan: parsed.dietaryAdded.includes('vegan'),
      vegetarian: parsed.dietaryAdded.includes('vegetarian'),
      glutenFree: parsed.dietaryAdded.includes('glutenFree'),
      dairyFree: parsed.dietaryAdded.includes('dairyFree'),
      nonAlcoholic: theme === 'kids-craft' || parsed.dietaryAdded.includes('nonAlcoholic'),
    };
    const kidsCount = theme === 'kids-craft' ? Math.round(guestCount * 0.6) : 0;
    const items = buildPlanItems({
      theme,
      partyType,
      guestCount,
      kidsCount,
      preferEco: preferEco || parsed.preferEco,
      dietary,
      budgetCap,
      includeKeywords: parsed.includeKeywords,
      budgetLean: parsed.budgetLean,
    });

    const newPlan: PartyPlan = {
      id: `plan-${Date.now()}`,
      name: name.trim() || `${THEME_META[theme].label} Gathering`,
      partyType,
      eventDate,
      venue: venue.trim() || 'Home Venue',
      theme,
      guestCount,
      kidsCount,
      durationHours: theme === 'kids-craft' ? 3 : 4,
      budgetCap,
      preferEco: preferEco || parsed.preferEco,
      dietary,
      specialRequests: specialRequests.trim(),
      fulfillment: 'pickup',
      fulfillmentWindow: FULFILLMENT_WINDOWS[3],
      storeLocation: CYMBALMART_STORES[0],
      eventDefined: true,
      listReviewed: false,
      items,
      updatedAt: new Date().toISOString(),
    };
    onCreatePlan(newPlan);
    setName('');
    setVenue('');
    setSpecialRequests('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new CymbalMart event plan"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-[#14181F]/40 backdrop-blur-[1px] cursor-pointer"
        aria-label="Close modal"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-lg bg-white border border-[#E4E7EB] rounded-xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between border-b border-[#E4E7EB] pb-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#14181F]">New Event Plan</h2>
            <p className="text-xs text-[#5A6577] mt-1">
              CymbalMart will build a budget-conscious shopping list from your event details.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5A6577] hover:bg-[#F0F2F5] hover:text-[#14181F] cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Event Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Sunday Patio Brunch"
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">Party Type</label>
              <select
                value={partyType}
                onChange={(e) => handlePartyTypeChange(e.target.value as PartyType)}
                className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              >
                {PARTY_TYPES.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">Theme</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as PartyTheme)}
                className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              >
                {Object.entries(THEME_META).map(([id, meta]) => (
                  <option key={id} value={id}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">Guests</label>
              <input
                type="number"
                min="4"
                max="100"
                value={guestCount}
                onChange={(e) => setGuestCount(Math.max(4, Number(e.target.value) || 4))}
                className="w-full h-10 px-3 font-mono text-sm tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">Budget ($)</label>
              <input
                type="number"
                min="50"
                step="10"
                value={budgetCap}
                onChange={(e) => setBudgetCap(Math.max(50, Number(e.target.value) || 50))}
                className="w-full h-10 px-3 font-mono text-sm tabular-nums bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#5A6577]">Date</label>
              <input
                type="date"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#5A6577]">Special Requests (optional)</label>
            <input
              type="text"
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g., vegan desserts, mocktails, string lights..."
              className="w-full h-10 px-3 text-sm bg-[#F8F9FA] border border-[#E4E7EB] rounded-lg"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#14181F] cursor-pointer">
            <input
              type="checkbox"
              checked={preferEco}
              onChange={(e) => setPreferEco(e.target.checked)}
              className="h-4 w-4 accent-[#0F5C4D] rounded"
            />
            Prefer eco-friendly tableware and supplies
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E4E7EB]">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 text-sm font-medium text-[#5A6577] hover:text-[#14181F] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-10 px-5 text-sm font-medium text-white bg-[#0F5C4D] hover:bg-[#0B463B] rounded-lg transition-colors cursor-pointer"
          >
            Create & Review List
          </button>
        </div>
      </form>
    </div>
  );
}
