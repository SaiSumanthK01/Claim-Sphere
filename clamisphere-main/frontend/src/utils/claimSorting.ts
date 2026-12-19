import { ClaimSummary } from '../types';

export type ClaimDateOrder = 'newest' | 'oldest';

export const sortClaimsByServiceDate = (
  claims: ClaimSummary[],
  order: ClaimDateOrder
): ClaimSummary[] =>
  [...claims].sort((a, b) => {
    const dateA = Date.parse(a.service_date);
    const dateB = Date.parse(b.service_date);
    const timeA = Number.isNaN(dateA) ? 0 : dateA;
    const timeB = Number.isNaN(dateB) ? 0 : dateB;
    return order === 'newest' ? timeB - timeA : timeA - timeB;
  });
