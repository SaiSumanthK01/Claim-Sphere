export const sortClaimsByServiceDate = (claims, order) => [...claims].sort((a, b) => {
  const dateA = Date.parse(a.service_date);
  const dateB = Date.parse(b.service_date);
  const timeA = Number.isNaN(dateA) ? 0 : dateA;
  const timeB = Number.isNaN(dateB) ? 0 : dateB;
  return order === 'newest' ? timeB - timeA : timeA - timeB;
});
