export const filterClaimsBySubmissionDate = (claims, startDate, endDate) => {
  if (!startDate && !endDate)
    return claims;
  return claims.filter((claim) => {
    const submittedDate = claim.submitted_at?.slice(0, 10);
    if (!submittedDate)
      return false;
    return (!startDate || submittedDate >= startDate) && (!endDate || submittedDate <= endDate);
  });
};
