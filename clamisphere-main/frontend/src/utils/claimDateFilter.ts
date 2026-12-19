export interface ClaimWithSubmissionDate {
  submitted_at?: string | null;
}

export const filterClaimsBySubmissionDate = <T extends ClaimWithSubmissionDate>(
  claims: T[],
  startDate?: string,
  endDate?: string
): T[] => {
  if (!startDate && !endDate) return claims;

  return claims.filter((claim) => {
    const submittedDate = claim.submitted_at?.slice(0, 10);
    if (!submittedDate) return false;
    return (!startDate || submittedDate >= startDate) && (!endDate || submittedDate <= endDate);
  });
};
