import { describe, expect, it } from 'vitest';
import { ClaimSummary } from '../types';
import { sortClaimsByServiceDate } from '../utils/claimSorting';
import { filterClaimsBySubmissionDate } from '../utils/claimDateFilter';

const claim = (id: string, service_date: string) => ({ id, service_date }) as ClaimSummary;

describe('sortClaimsByServiceDate', () => {
  it('sorts in both directions without mutating the source list', () => {
    const claims = [claim('older', '2026-02-04'), claim('newer', '2026-11-10'), claim('middle', '2026-06-28')];

    expect(sortClaimsByServiceDate(claims, 'newest').map((item) => item.id)).toEqual(['newer', 'middle', 'older']);
    expect(sortClaimsByServiceDate(claims, 'oldest').map((item) => item.id)).toEqual(['older', 'middle', 'newer']);
    expect(claims.map((item) => item.id)).toEqual(['older', 'newer', 'middle']);
  });

  describe('filterClaimsBySubmissionDate', () => {
    it('filters inclusively by submitted date without relying on service date', () => {
      const claims = [
        { id: 'before', submitted_at: '2026-03-09T22:00:00.000Z', service_date: '2026-03-15' },
        { id: 'start', submitted_at: '2026-03-10T01:00:00.000Z', service_date: '2025-12-01' },
        { id: 'end', submitted_at: '2026-03-20T23:59:00.000Z', service_date: '2027-01-01' },
        { id: 'after', submitted_at: '2026-03-21T00:00:00.000Z', service_date: '2026-03-10' },
      ];

      expect(filterClaimsBySubmissionDate(claims, '2026-03-10', '2026-03-20').map((item) => item.id))
        .toEqual(['start', 'end']);
      expect(filterClaimsBySubmissionDate(claims).map((item) => item.id))
        .toEqual(['before', 'start', 'end', 'after']);
    });
  });
});
