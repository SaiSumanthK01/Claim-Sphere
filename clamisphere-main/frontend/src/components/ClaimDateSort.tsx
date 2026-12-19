import React from 'react';
import { CalendarDays } from 'lucide-react';
import { ClaimDateOrder } from '../utils/claimSorting';

interface ClaimDateSortProps {
  order: ClaimDateOrder;
  onChange: (order: ClaimDateOrder) => void;
}

export const ClaimDateSort: React.FC<ClaimDateSortProps> = ({ order, onChange }) => (
  <label className="relative inline-flex items-center">
    <CalendarDays className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
    <select
      aria-label="Sort claims by service date"
      value={order}
      onChange={(event) => onChange(event.target.value as ClaimDateOrder)}
      className="rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3.5 text-sm"
    >
      <option value="newest">Newest service date</option>
      <option value="oldest">Oldest service date</option>
    </select>
  </label>
);
