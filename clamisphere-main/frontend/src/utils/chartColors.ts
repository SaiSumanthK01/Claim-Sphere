const CLAIM_STATUS_COLORS: Record<string, string> = {
  SUBMITTED: '#4F7CAC',
  AI_PROCESSING: '#8B6BB7',
  UNDER_REVIEW: '#168C8C',
  CLARIFICATION_REQUESTED: '#D99A2B',
  UNDER_INVESTIGATION: '#E67E52',
  APPROVED: '#43A074',
  PAYMENT_PROCESSING: '#35A6A3',
  SETTLED: '#158265',
  REJECTED: '#D94F70',
};

export const CHART_SERIES_COLORS = [
  '#168C8C',
  '#D94F70',
  '#E2A63B',
  '#3B82C4',
  '#43A074',
  '#8B6BB7',
];

export const RISK_CATEGORY_COLORS: Record<string, string> = {
  LOW: '#43A074',
  MEDIUM: '#E2A63B',
  HIGH: '#E67E52',
  CRITICAL: '#D94F70',
};

export const RISK_SIGNAL_COLORS = {
  highRisk: '#D94F70',
  duplicates: '#E2A63B',
  policyMismatch: '#8B6BB7',
};

export const SHAP_COLORS = {
  increasesRisk: '#D94F70',
  decreasesRisk: '#43A074',
};

export const getClaimStatusColor = (status: string) =>
  CLAIM_STATUS_COLORS[status.trim().toUpperCase().replace(/\s+/g, '_')] || '#94A3B8';
