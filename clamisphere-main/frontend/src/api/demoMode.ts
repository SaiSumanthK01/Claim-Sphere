import { AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { createDemoPdf } from './demoDocuments';

const STORE_KEY = 'claimsphere_demo_store';

const now = () => new Date().toISOString();

type DemoClaim = {
  id: string;
  claim_number: string;
  patient_id: string;
  patient_name: string;
  hospital_id: string;
  hospital_display_name: string;
  category_id: number;
  category_name: string;
  policy_number: string;
  policy_name: string;
  invoice_number: string;
  service_date: string;
  diagnosis_code: string;
  diagnosis_description: string;
  claimed_amount: number;
  approved_amount: number | null;
  priority: string;
  status: string;
  policy_valid: boolean;
  duplicate_flagged: boolean;
  ai_risk_score: number | null;
  ai_risk_category: string;
  submitted_at: string;
  reviewer_remarks: string;
  rejection_reason?: string;
};

const seed = () => ({
  version: 6,
  policies: [
    { id: '44444444-4444-4444-4444-444444444401', policy_code: 'CS-GOLD-2026', name: 'ClaimSphere Gold Comprehensive', plan_type: 'INDIVIDUAL', description: 'Comprehensive inpatient, outpatient, emergency, and diagnostic coverage.', annual_coverage_limit: 250000, deductible_amount: 500, co_pay_percentage: 10, waiting_period_days: 30, monthly_premium: 420, active: true },
    { id: '44444444-4444-4444-4444-444444444402', policy_code: 'CS-CORP-2026', name: 'ClaimSphere Enterprise Shield', plan_type: 'CORPORATE', description: 'Group health plan with high surgical limits.', annual_coverage_limit: 500000, deductible_amount: 250, co_pay_percentage: 5, waiting_period_days: 0, monthly_premium: 610, active: true },
  ],
  categories: [
    { id: 1, code: 'INPATIENT', name: 'Inpatient Hospitalization', description: 'Inpatient care', default_co_pay_percent: 10, active: true },
    { id: 2, code: 'OUTPATIENT', name: 'Outpatient Consultation', description: 'Clinic care', default_co_pay_percent: 15, active: true },
    { id: 3, code: 'DIAGNOSTIC', name: 'Diagnostics & Imaging', description: 'Tests and imaging', default_co_pay_percent: 10, active: true },
    { id: 4, code: 'PHARMACY', name: 'Prescription Medications', description: 'Prescription drugs', default_co_pay_percent: 20, active: true },
    { id: 5, code: 'EMERGENCY', name: 'Emergency Room Care', description: 'Emergency care', default_co_pay_percent: 5, active: true },
  ],
  auditLogs: [
    { id: 'a1', actor_email: 'admin@claimsphere.io', service_name: 'user-service', action: 'UPDATE_SYSTEM_CONFIG', resource_type: 'CONFIG', resource_id: 'ai.risk.high_threshold', created_at: now() },
    { id: 'a2', actor_email: 'reviewer@claimsphere.io', service_name: 'claims-service', action: 'SUBMIT_REVIEW', resource_type: 'CLAIM', resource_id: 'CLM-2026-000101', created_at: now() },
    { id: 'a3', actor_email: 'hospital@claimsphere.io', service_name: 'claims-service', action: 'CREATE_CLAIM', resource_type: 'CLAIM', resource_id: 'CLM-2026-000101', created_at: now() },
  ],
  configs: [
    { config_key: 'ai.risk.high_threshold', config_value: '70', description: 'Risk score threshold above which claims are flagged HIGH priority' },
    { config_key: 'ai.duplicate.similarity_threshold', config_value: '0.78', description: 'Minimum similarity score to flag a duplicate claim' },
    { config_key: 'documents.max_upload_mb', config_value: '15', description: 'Maximum file size per uploaded document' },
  ],
  users: [
    { id: '11111111-1111-1111-1111-111111111101', email: 'patient@claimsphere.io', full_name: 'Aarav Sharma', roles: ['ROLE_PATIENT'], active: true },
    { id: '11111111-1111-1111-1111-111111111102', email: 'hospital@claimsphere.io', full_name: 'Metro Care General Hospital', roles: ['ROLE_HOSPITAL'], active: true },
    { id: '11111111-1111-1111-1111-111111111103', email: 'reviewer@claimsphere.io', full_name: 'Dr. Elena Vance', roles: ['ROLE_REVIEWER'], active: true },
    { id: '11111111-1111-1111-1111-111111111104', email: 'admin@claimsphere.io', full_name: 'Marcus Sterling', roles: ['ROLE_ADMIN'], active: true },
  ],
  hospitals: [
    { id: '33333333-3333-3333-3333-333333333301', user_id: '11111111-1111-1111-1111-111111111102', name: 'Metro Care General Hospital', registration_number: 'TX-HOSP-1041', network_tier: 'IN_NETWORK', verified: true, city: 'Austin', state: 'TX' },
  ],
  patients: [
    { id: '22222222-2222-2222-2222-222222222201', user_id: '11111111-1111-1111-1111-111111111101', full_name: 'Aarav Sharma', first_name: 'Aarav', last_name: 'Sharma', date_of_birth: '1992-04-18', gender: 'MALE', blood_group: 'O+', medical_record_number: 'MRN-SYN-10041', city: 'Austin', state: 'TX' },
  ],
  myPolicies: [
    { id: '55555555-5555-5555-5555-555555555501', patient_id: '22222222-2222-2222-2222-222222222201', policy_id: '44444444-4444-4444-4444-444444444401', policy_code: 'CS-GOLD-2026', policy_name: 'ClaimSphere Gold Comprehensive', policy_number: 'POL-CS-2026-00941', plan_type: 'INDIVIDUAL', description: 'Comprehensive coverage', start_date: '2026-01-01', end_date: '2026-12-31', utilized_amount: 4250, annual_coverage_limit: 250000, deductible_amount: 500, co_pay_percentage: 10, status: 'ACTIVE' },
  ],
  claims: [
    { id: '66666666-6666-6666-6666-666666666601', claim_number: 'CLM-2026-000101', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 1, category_name: 'Inpatient Hospitalization', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-4410', service_date: '2026-11-10', diagnosis_code: 'K35.80', diagnosis_description: 'Acute appendicitis', claimed_amount: 14850, approved_amount: null, priority: 'HIGH', status: 'UNDER_REVIEW', policy_valid: true, duplicate_flagged: false, ai_risk_score: 24.5, ai_risk_category: 'LOW', submitted_at: now(), reviewer_remarks: 'Awaiting final verification.' },
    { id: '66666666-6666-6666-6666-666666666602', claim_number: 'CLM-2026-000102', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 2, category_name: 'Outpatient Consultation', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-3982', service_date: '2026-10-22', diagnosis_code: 'M54.5', diagnosis_description: 'Lower back pain consultation', claimed_amount: 4200, approved_amount: 3990, priority: 'NORMAL', status: 'SETTLED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 12, ai_risk_category: 'LOW', submitted_at: '2026-10-23T09:30:00.000Z', reviewer_remarks: 'Approved and paid after standard policy checks.' },
    { id: '66666666-6666-6666-6666-666666666603', claim_number: 'CLM-2026-000103', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 3, category_name: 'Diagnostics & Imaging', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-3517', service_date: '2026-09-16', diagnosis_code: 'R10.9', diagnosis_description: 'Abdominal ultrasound and diagnostic imaging', claimed_amount: 9200, approved_amount: 8460, priority: 'NORMAL', status: 'APPROVED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 18, ai_risk_category: 'LOW', submitted_at: '2026-09-17T14:10:00.000Z', reviewer_remarks: 'Eligible diagnostics approved under the active policy.' },
    { id: '66666666-6666-6666-6666-666666666604', claim_number: 'CLM-2026-000104', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 1, category_name: 'Inpatient Hospitalization', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-2920', service_date: '2026-08-03', diagnosis_code: 'S93.4', diagnosis_description: 'Ankle sprain emergency evaluation', claimed_amount: 3600, approved_amount: null, priority: 'HIGH', status: 'CLARIFICATION_REQUESTED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 55, ai_risk_category: 'MEDIUM', submitted_at: '2026-08-04T11:45:00.000Z', reviewer_remarks: 'Please attach the itemized emergency department invoice.' },
    { id: '66666666-6666-6666-6666-666666666605', claim_number: 'CLM-2026-000105', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 4, category_name: 'Prescription Medications', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-2440', service_date: '2026-06-28', diagnosis_code: 'J06.9', diagnosis_description: 'Prescription medication following acute respiratory infection', claimed_amount: 1875, approved_amount: 0, priority: 'LOW', status: 'REJECTED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 31, ai_risk_category: 'LOW', submitted_at: '2026-06-29T08:20:00.000Z', reviewer_remarks: 'The submitted medication is excluded by this plan.', rejection_reason: 'Medication is not covered under the current policy.' },
    { id: '66666666-6666-6666-6666-666666666606', claim_number: 'CLM-2026-000106', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 5, category_name: 'Emergency Room Care', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-1904', service_date: '2026-05-12', diagnosis_code: 'N20.0', diagnosis_description: 'Emergency kidney stone treatment', claimed_amount: 22200, approved_amount: null, priority: 'URGENT', status: 'UNDER_INVESTIGATION', policy_valid: true, duplicate_flagged: true, ai_risk_score: 82, ai_risk_category: 'HIGH', submitted_at: '2026-05-13T16:05:00.000Z', reviewer_remarks: 'Potential invoice match is undergoing manual review.' },
    { id: '66666666-6666-6666-6666-666666666607', claim_number: 'CLM-2026-000107', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 2, category_name: 'Outpatient Consultation', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-1428', service_date: '2026-03-19', diagnosis_code: 'H10.9', diagnosis_description: 'Outpatient eye care consultation', claimed_amount: 1250, approved_amount: null, priority: 'NORMAL', status: 'SUBMITTED', policy_valid: true, duplicate_flagged: false, ai_risk_score: null, ai_risk_category: 'LOW', submitted_at: '2026-03-20T10:00:00.000Z', reviewer_remarks: '' },
    { id: '66666666-6666-6666-6666-666666666608', claim_number: 'CLM-2026-000108', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 1, category_name: 'Inpatient Hospitalization', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-1021', service_date: '2026-02-04', diagnosis_code: 'K80.2', diagnosis_description: 'Gallstone day procedure and recovery care', claimed_amount: 8900, approved_amount: 8200, priority: 'NORMAL', status: 'SETTLED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 21, ai_risk_category: 'LOW', submitted_at: '2026-02-05T12:15:00.000Z', reviewer_remarks: 'Final settlement completed.' },
  ] as DemoClaim[],
  notifications: [
    { id: 'n1', recipient_id: '11111111-1111-1111-1111-111111111101', claim_id: '66666666-6666-6666-6666-666666666601', title: 'Claim submitted', message: 'CLM-2026-000101 is ready for review.', notification_type: 'CLAIM_UPDATE', read_flag: false, created_at: now() },
  ],
});

const createAdditionalClaims = (): DemoClaim[] => {
  const examples: DemoClaim[] = [
  { id: '66666666-6666-6666-6666-666666666609', claim_number: 'CLM-2026-000109', patient_id: '22222222-2222-2222-2222-222222222202', patient_name: 'Maya Chen', hospital_id: '33333333-3333-3333-3333-333333333302', hospital_display_name: 'Valley Health Medical Center', category_id: 3, category_name: 'Diagnostics & Imaging', policy_number: 'POL-CS-2026-01035', policy_name: 'ClaimSphere Enterprise Shield', invoice_number: 'INV-VH-2026-6201', service_date: '2026-12-02', diagnosis_code: 'R07.9', diagnosis_description: 'Cardiac diagnostic imaging and consultation', claimed_amount: 7350, approved_amount: null, priority: 'HIGH', status: 'UNDER_REVIEW', policy_valid: true, duplicate_flagged: false, ai_risk_score: 38, ai_risk_category: 'MEDIUM', submitted_at: '2026-12-03T10:15:00.000Z', reviewer_remarks: 'Supporting diagnostic report received and under review.' },
  { id: '66666666-6666-6666-6666-666666666610', claim_number: 'CLM-2026-000110', patient_id: '22222222-2222-2222-2222-222222222203', patient_name: 'Noah Williams', hospital_id: '33333333-3333-3333-3333-333333333303', hospital_display_name: 'Cedar Grove Medical Center', category_id: 4, category_name: 'Prescription Medications', policy_number: 'POL-CS-2026-01127', policy_name: 'ClaimSphere Family Complete', invoice_number: 'INV-CG-2026-1710', service_date: '2026-11-18', diagnosis_code: 'E11.9', diagnosis_description: 'Ongoing prescription medication supply', claimed_amount: 1640, approved_amount: 1510, priority: 'NORMAL', status: 'SETTLED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 15, ai_risk_category: 'LOW', submitted_at: '2026-11-19T13:40:00.000Z', reviewer_remarks: 'Covered prescription expense settled.' },
  { id: '66666666-6666-6666-6666-666666666611', claim_number: 'CLM-2026-000111', patient_id: '22222222-2222-2222-2222-222222222202', patient_name: 'Maya Chen', hospital_id: '33333333-3333-3333-3333-333333333302', hospital_display_name: 'Valley Health Medical Center', category_id: 1, category_name: 'Inpatient Hospitalization', policy_number: 'POL-CS-2026-01035', policy_name: 'ClaimSphere Enterprise Shield', invoice_number: 'INV-VH-2026-5880', service_date: '2026-10-29', diagnosis_code: 'J18.9', diagnosis_description: 'Inpatient treatment for community-acquired pneumonia', claimed_amount: 18600, approved_amount: null, priority: 'URGENT', status: 'CLARIFICATION_REQUESTED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 62, ai_risk_category: 'HIGH', submitted_at: '2026-10-30T09:05:00.000Z', reviewer_remarks: 'Please provide the itemized discharge summary and room-charge breakdown.' },
  { id: '66666666-6666-6666-6666-666666666612', claim_number: 'CLM-2026-000112', patient_id: '22222222-2222-2222-2222-222222222203', patient_name: 'Noah Williams', hospital_id: '33333333-3333-3333-3333-333333333303', hospital_display_name: 'Cedar Grove Medical Center', category_id: 2, category_name: 'Outpatient Consultation', policy_number: 'POL-CS-2026-01127', policy_name: 'ClaimSphere Family Complete', invoice_number: 'INV-CG-2026-1442', service_date: '2026-09-11', diagnosis_code: 'M25.5', diagnosis_description: 'Outpatient joint pain consultation', claimed_amount: 2800, approved_amount: 0, priority: 'LOW', status: 'REJECTED', policy_valid: false, duplicate_flagged: false, ai_risk_score: 72, ai_risk_category: 'HIGH', submitted_at: '2026-09-12T08:30:00.000Z', reviewer_remarks: 'Service date falls outside the enrolled coverage period.', rejection_reason: 'Policy was inactive on the service date.' },
  { id: '66666666-6666-6666-6666-666666666613', claim_number: 'CLM-2026-000113', patient_id: '22222222-2222-2222-2222-222222222201', patient_name: 'Aarav Sharma', hospital_id: '33333333-3333-3333-3333-333333333301', hospital_display_name: 'Metro Care General Hospital', category_id: 5, category_name: 'Emergency Room Care', policy_number: 'POL-CS-2026-00941', policy_name: 'ClaimSphere Gold Comprehensive', invoice_number: 'INV-MC-2026-6090', service_date: '2026-08-21', diagnosis_code: 'S09.90', diagnosis_description: 'Emergency evaluation after a minor head injury', claimed_amount: 6400, approved_amount: null, priority: 'HIGH', status: 'UNDER_INVESTIGATION', policy_valid: true, duplicate_flagged: true, ai_risk_score: 87, ai_risk_category: 'CRITICAL', submitted_at: '2026-08-22T18:25:00.000Z', reviewer_remarks: 'An invoice reference match requires a manual review.' },
  { id: '66666666-6666-6666-6666-666666666614', claim_number: 'CLM-2026-000114', patient_id: '22222222-2222-2222-2222-222222222202', patient_name: 'Maya Chen', hospital_id: '33333333-3333-3333-3333-333333333302', hospital_display_name: 'Valley Health Medical Center', category_id: 2, category_name: 'Outpatient Consultation', policy_number: 'POL-CS-2026-01035', policy_name: 'ClaimSphere Enterprise Shield', invoice_number: 'INV-VH-2026-4950', service_date: '2026-07-08', diagnosis_code: 'G43.9', diagnosis_description: 'Outpatient migraine specialist consultation', claimed_amount: 1200, approved_amount: 1080, priority: 'NORMAL', status: 'APPROVED', policy_valid: true, duplicate_flagged: false, ai_risk_score: 19, ai_risk_category: 'LOW', submitted_at: '2026-07-09T15:10:00.000Z', reviewer_remarks: 'Approved within plan limits.' },
  { id: '66666666-6666-6666-6666-666666666615', claim_number: 'CLM-2026-000115', patient_id: '22222222-2222-2222-2222-222222222203', patient_name: 'Noah Williams', hospital_id: '33333333-3333-3333-3333-333333333303', hospital_display_name: 'Cedar Grove Medical Center', category_id: 3, category_name: 'Diagnostics & Imaging', policy_number: 'POL-CS-2026-01127', policy_name: 'ClaimSphere Family Complete', invoice_number: 'INV-CG-2026-0972', service_date: '2026-05-04', diagnosis_code: 'R10.9', diagnosis_description: 'Abdominal ultrasound diagnostic study', claimed_amount: 3150, approved_amount: null, priority: 'NORMAL', status: 'SUBMITTED', policy_valid: true, duplicate_flagged: false, ai_risk_score: null, ai_risk_category: 'LOW', submitted_at: '2026-05-05T11:00:00.000Z', reviewer_remarks: '' },
  ];
  const patients = [
    { id: '22222222-2222-2222-2222-222222222201', name: 'Aarav Sharma', policyNumber: 'POL-CS-2026-00941', policyName: 'ClaimSphere Gold Comprehensive' },
    { id: '22222222-2222-2222-2222-222222222202', name: 'Maya Chen', policyNumber: 'POL-CS-2026-01035', policyName: 'ClaimSphere Enterprise Shield' },
    { id: '22222222-2222-2222-2222-222222222203', name: 'Noah Williams', policyNumber: 'POL-CS-2026-01127', policyName: 'ClaimSphere Family Complete' },
    { id: '22222222-2222-2222-2222-222222222204', name: 'Olivia Patel', policyNumber: 'POL-CS-2026-01204', policyName: 'ClaimSphere Gold Comprehensive' },
    { id: '22222222-2222-2222-2222-222222222205', name: 'Ethan Brooks', policyNumber: 'POL-CS-2026-01319', policyName: 'ClaimSphere Family Complete' },
  ];
  const hospitals = [
    { id: '33333333-3333-3333-3333-333333333301', name: 'Metro Care General Hospital', code: 'MC' },
    { id: '33333333-3333-3333-3333-333333333302', name: 'Valley Health Medical Center', code: 'VH' },
    { id: '33333333-3333-3333-3333-333333333303', name: 'Cedar Grove Medical Center', code: 'CG' },
    { id: '33333333-3333-3333-3333-333333333304', name: 'Harbor Point Regional Hospital', code: 'HP' },
    { id: '33333333-3333-3333-3333-333333333305', name: 'Northstar Family Clinic', code: 'NS' },
  ];
  const categoryNames = ['Inpatient Hospitalization', 'Outpatient Consultation', 'Diagnostics & Imaging', 'Prescription Medications', 'Emergency Room Care'];
  const diagnosis = [
    ['K35.80', 'Acute appendicitis'],
    ['M54.5', 'Lower back pain consultation'],
    ['R10.9', 'Diagnostic imaging and laboratory work'],
    ['E11.9', 'Prescription medication refill'],
    ['S09.90', 'Emergency evaluation after an injury'],
  ];
  const statuses = ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'SETTLED', 'CLARIFICATION_REQUESTED', 'UNDER_INVESTIGATION', 'REJECTED'];
  const generated = Array.from({ length: 285 }, (_, index): DemoClaim => {
    const sequence = index + 116;
    const patient = patients[index % patients.length];
    const hospital = hospitals[(index * 3) % hospitals.length];
    const categoryId = (index % categoryNames.length) + 1;
    const status = statuses[index % statuses.length];
    const [diagnosisCode, diagnosisDescription] = diagnosis[categoryId - 1];
    const serviceDate = new Date(Date.UTC(2026, index % 12, 4 + ((index * 3) % 24))).toISOString().slice(0, 10);
    const claimedAmount = 1250 + ((index * 1879) % 24000);
    const policyValid = !(status === 'REJECTED' && index % 2 === 0);
    const riskTier = index % 25;
    const duplicateFlagged = index % 15 === 0;
    const aiRiskScore = status === 'SUBMITTED'
      ? null
      : riskTier === 0
      ? 84 + (index % 16)
      : riskTier === 1
      ? 62 + (index % 18)
      : riskTier <= 6
      ? 36 + (index % 24)
      : 8 + (index % 27);
    const aiRiskCategory = aiRiskScore === null || aiRiskScore < 35
      ? 'LOW'
      : aiRiskScore < 60
      ? 'MEDIUM'
      : aiRiskScore < 82
      ? 'HIGH'
      : 'CRITICAL';
    const approvedAmount = status === 'SETTLED' || status === 'APPROVED'
      ? Math.round(claimedAmount * 0.88)
      : status === 'REJECTED'
      ? 0
      : null;
    return {
      id: `66666666-6666-6666-6666-${666666666000 + sequence}`,
      claim_number: `CLM-2026-${String(sequence).padStart(6, '0')}`,
      patient_id: patient.id,
      patient_name: patient.name,
      hospital_id: hospital.id,
      hospital_display_name: hospital.name,
      category_id: categoryId,
      category_name: categoryNames[categoryId - 1],
      policy_number: patient.policyNumber,
      policy_name: patient.policyName,
      invoice_number: `INV-${hospital.code}-2026-${String(7000 + index).slice(-4)}`,
      service_date: serviceDate,
      diagnosis_code: diagnosisCode,
      diagnosis_description: diagnosisDescription,
      claimed_amount: claimedAmount,
      approved_amount: approvedAmount,
      priority: duplicateFlagged || aiRiskCategory === 'HIGH'
        ? 'HIGH'
        : aiRiskCategory === 'CRITICAL'
        ? 'URGENT'
        : 'NORMAL',
      status,
      policy_valid: policyValid,
      duplicate_flagged: duplicateFlagged,
      ai_risk_score: aiRiskScore,
      ai_risk_category: aiRiskCategory,
      submitted_at: `${serviceDate}T14:00:00.000Z`,
      reviewer_remarks: status === 'CLARIFICATION_REQUESTED'
        ? 'Please attach the itemized service invoice.'
        : status === 'REJECTED'
        ? 'The claim does not meet the sample policy conditions.'
        : status === 'UNDER_INVESTIGATION'
        ? 'Manual review is in progress.'
        : '',
    };
  });
  return [...examples, ...generated];
};

const createSampleDocument = (
  claim: DemoClaim,
  documentType = 'Medical Bill',
  sourceFilename?: string,
  id = `${claim.id}-sample-invoice`
) => {
  const fileType = documentType.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const document = {
    id,
    claim_id: claim.id,
    original_filename: `SAMPLE-${claim.claim_number}-${fileType || 'document'}.pdf`,
    content_type: 'application/pdf',
    file_size_bytes: 0,
    sha256_fingerprint: `SAMPLE-${claim.id}`,
    declared_document_type: documentType,
    ai_predicted_type: documentType,
    ai_classification_confidence: 0.98,
    demo_generated: true,
    raw_text: [
      'SYNTHETIC SAMPLE DOCUMENT - NOT A REAL MEDICAL RECORD',
      `Claim: ${claim.claim_number}`,
      `Invoice: ${claim.invoice_number || 'N/A'}`,
      `Patient: ${claim.patient_name}`,
      `Hospital: ${claim.hospital_display_name || 'N/A'}`,
      `Service date: ${claim.service_date}`,
      `Claimed amount: $${Number(claim.claimed_amount).toFixed(2)}`,
    ].join('\n'),
    extracted_invoice_number: claim.invoice_number,
    extracted_date: claim.service_date,
    extracted_hospital_name: claim.hospital_display_name,
    extracted_patient_name: claim.patient_name,
    extracted_total_amount: Number(claim.claimed_amount),
    ocr_confidence: 0.98,
    uploaded_at: claim.submitted_at,
    source_filename: sourceFilename,
  };
  document.file_size_bytes = createDemoPdf([
    'ClaimSphere - SYNTHETIC SAMPLE DOCUMENT',
    'NOT A REAL MEDICAL RECORD - FOR DEMONSTRATION ONLY',
    `Document type: ${document.declared_document_type}`,
    `Claim number: ${claim.claim_number}`,
    `Invoice number: ${claim.invoice_number || 'N/A'}`,
    `Patient: ${claim.patient_name}`,
    `Hospital: ${claim.hospital_display_name || 'N/A'}`,
    `Service date: ${claim.service_date}`,
    `Diagnosis: ${claim.diagnosis_description}`,
    `Claimed amount: $${Number(claim.claimed_amount).toFixed(2)}`,
    ...(sourceFilename ? [`Submitted filename: ${sourceFilename}`] : []),
  ]).size;
  return document;
};

const createDemoSeed = () => {
  const store = seed();
  store.version = 6;
  store.users.push(
    { id: '11111111-1111-1111-1111-111111111105', email: 'patient.maya@claimsphere.io', full_name: 'Maya Chen', roles: ['ROLE_PATIENT'], active: true },
    { id: '11111111-1111-1111-1111-111111111106', email: 'patient.noah@claimsphere.io', full_name: 'Noah Williams', roles: ['ROLE_PATIENT'], active: true },
    { id: '11111111-1111-1111-1111-111111111107', email: 'hospital.valley@claimsphere.io', full_name: 'Valley Health Medical Center', roles: ['ROLE_HOSPITAL'], active: true },
    { id: '11111111-1111-1111-1111-111111111108', email: 'hospital.cedar@claimsphere.io', full_name: 'Cedar Grove Medical Center', roles: ['ROLE_HOSPITAL'], active: true },
    { id: '11111111-1111-1111-1111-111111111109', email: 'patient.olivia@claimsphere.io', full_name: 'Olivia Patel', roles: ['ROLE_PATIENT'], active: true },
    { id: '11111111-1111-1111-1111-111111111110', email: 'patient.ethan@claimsphere.io', full_name: 'Ethan Brooks', roles: ['ROLE_PATIENT'], active: true },
    { id: '11111111-1111-1111-1111-111111111111', email: 'hospital.harbor@claimsphere.io', full_name: 'Harbor Point Regional Hospital', roles: ['ROLE_HOSPITAL'], active: true },
    { id: '11111111-1111-1111-1111-111111111112', email: 'hospital.northstar@claimsphere.io', full_name: 'Northstar Family Clinic', roles: ['ROLE_HOSPITAL'], active: true }
  );
  store.hospitals.push(
    { id: '33333333-3333-3333-3333-333333333302', user_id: '11111111-1111-1111-1111-111111111107', name: 'Valley Health Medical Center', registration_number: 'IL-HOSP-2088', network_tier: 'IN_NETWORK', verified: true, city: 'Chicago', state: 'IL' },
    { id: '33333333-3333-3333-3333-333333333303', user_id: '11111111-1111-1111-1111-111111111108', name: 'Cedar Grove Medical Center', registration_number: 'CO-HOSP-3902', network_tier: 'OUT_OF_NETWORK', verified: false, city: 'Denver', state: 'CO' },
    { id: '33333333-3333-3333-3333-333333333304', user_id: '11111111-1111-1111-1111-111111111111', name: 'Harbor Point Regional Hospital', registration_number: 'WA-HOSP-5401', network_tier: 'IN_NETWORK', verified: true, city: 'Seattle', state: 'WA' },
    { id: '33333333-3333-3333-3333-333333333305', user_id: '11111111-1111-1111-1111-111111111112', name: 'Northstar Family Clinic', registration_number: 'MA-CLINIC-3082', network_tier: 'OUT_OF_NETWORK', verified: false, city: 'Boston', state: 'MA' }
  );
  store.patients.push(
    { id: '22222222-2222-2222-2222-222222222202', user_id: '11111111-1111-1111-1111-111111111105', full_name: 'Maya Chen', first_name: 'Maya', last_name: 'Chen', date_of_birth: '1987-09-02', gender: 'FEMALE', blood_group: 'A+', medical_record_number: 'MRN-SYN-10522', city: 'Chicago', state: 'IL' },
    { id: '22222222-2222-2222-2222-222222222203', user_id: '11111111-1111-1111-1111-111111111106', full_name: 'Noah Williams', first_name: 'Noah', last_name: 'Williams', date_of_birth: '1979-01-27', gender: 'MALE', blood_group: 'B+', medical_record_number: 'MRN-SYN-10984', city: 'Denver', state: 'CO' },
    { id: '22222222-2222-2222-2222-222222222204', user_id: '11111111-1111-1111-1111-111111111109', full_name: 'Olivia Patel', first_name: 'Olivia', last_name: 'Patel', date_of_birth: '1990-06-11', gender: 'FEMALE', blood_group: 'AB+', medical_record_number: 'MRN-SYN-11220', city: 'Austin', state: 'TX' },
    { id: '22222222-2222-2222-2222-222222222205', user_id: '11111111-1111-1111-1111-111111111110', full_name: 'Ethan Brooks', first_name: 'Ethan', last_name: 'Brooks', date_of_birth: '1984-12-03', gender: 'MALE', blood_group: 'O-', medical_record_number: 'MRN-SYN-11917', city: 'Seattle', state: 'WA' }
  );
  store.policies.push({
    id: '44444444-4444-4444-4444-444444444403',
    policy_code: 'CS-FAMILY-2026',
    name: 'ClaimSphere Family Complete',
    plan_type: 'FAMILY',
    description: 'Family coverage with outpatient, diagnostic, and prescription benefits.',
    annual_coverage_limit: 400000,
    deductible_amount: 750,
    co_pay_percentage: 15,
    waiting_period_days: 15,
    monthly_premium: 720,
    active: true,
  });
  store.myPolicies.push(
    { id: '55555555-5555-5555-5555-555555555502', patient_id: '22222222-2222-2222-2222-222222222202', policy_id: '44444444-4444-4444-4444-444444444402', policy_code: 'CS-CORP-2026', policy_name: 'ClaimSphere Enterprise Shield', policy_number: 'POL-CS-2026-01035', plan_type: 'CORPORATE', description: 'Group health plan with high surgical limits.', start_date: '2026-01-01', end_date: '2026-12-31', utilized_amount: 18600, annual_coverage_limit: 500000, deductible_amount: 250, co_pay_percentage: 5, status: 'ACTIVE' },
    { id: '55555555-5555-5555-5555-555555555503', patient_id: '22222222-2222-2222-2222-222222222203', policy_id: '44444444-4444-4444-4444-444444444403', policy_code: 'CS-FAMILY-2026', policy_name: 'ClaimSphere Family Complete', policy_number: 'POL-CS-2026-01127', plan_type: 'FAMILY', description: 'Family coverage with outpatient, diagnostic, and prescription benefits.', start_date: '2026-01-01', end_date: '2026-12-31', utilized_amount: 3150, annual_coverage_limit: 400000, deductible_amount: 750, co_pay_percentage: 15, status: 'ACTIVE' },
    { id: '55555555-5555-5555-5555-555555555504', patient_id: '22222222-2222-2222-2222-222222222204', policy_id: '44444444-4444-4444-4444-444444444401', policy_code: 'CS-GOLD-2026', policy_name: 'ClaimSphere Gold Comprehensive', policy_number: 'POL-CS-2026-01204', plan_type: 'INDIVIDUAL', description: 'Comprehensive coverage', start_date: '2026-01-01', end_date: '2026-12-31', utilized_amount: 9200, annual_coverage_limit: 250000, deductible_amount: 500, co_pay_percentage: 10, status: 'ACTIVE' },
    { id: '55555555-5555-5555-5555-555555555505', patient_id: '22222222-2222-2222-2222-222222222205', policy_id: '44444444-4444-4444-4444-444444444403', policy_code: 'CS-FAMILY-2026', policy_name: 'ClaimSphere Family Complete', policy_number: 'POL-CS-2026-01319', plan_type: 'FAMILY', description: 'Family coverage with outpatient, diagnostic, and prescription benefits.', start_date: '2026-01-01', end_date: '2026-12-31', utilized_amount: 7350, annual_coverage_limit: 400000, deductible_amount: 750, co_pay_percentage: 15, status: 'ACTIVE' }
  );
  store.claims.push(...createAdditionalClaims());
  store.notifications.push(
    { id: 'n2', recipient_id: '11111111-1111-1111-1111-111111111101', claim_id: '66666666-6666-6666-6666-666666666604', title: 'Documents requested', message: 'Please review the clarification request for CLM-2026-000104.', notification_type: 'CLARIFICATION', read_flag: false, created_at: '2026-08-05T09:00:00.000Z' },
    { id: 'n3', recipient_id: '11111111-1111-1111-1111-111111111102', claim_id: '66666666-6666-6666-6666-666666666601', title: 'Claim in review', message: 'CLM-2026-000101 has entered the reviewer queue.', notification_type: 'CLAIM_UPDATE', read_flag: true, created_at: '2026-11-11T09:00:00.000Z' },
    { id: 'n4', recipient_id: '11111111-1111-1111-1111-111111111103', claim_id: '66666666-6666-6666-6666-666666666613', title: 'High-risk claim flagged', message: 'CLM-2026-000113 needs a manual duplicate review.', notification_type: 'REVIEW_ALERT', read_flag: false, created_at: '2026-08-22T19:00:00.000Z' },
    { id: 'n5', recipient_id: '11111111-1111-1111-1111-111111111105', claim_id: '66666666-6666-6666-6666-666666666609', title: 'Claim received', message: 'CLM-2026-000109 has been received by the insurer.', notification_type: 'CLAIM_UPDATE', read_flag: false, created_at: '2026-12-03T10:20:00.000Z' },
    { id: 'n6', recipient_id: '11111111-1111-1111-1111-111111111107', claim_id: '66666666-6666-6666-6666-666666666611', title: 'Clarification needed', message: 'Supporting discharge documentation is requested for CLM-2026-000111.', notification_type: 'CLARIFICATION', read_flag: false, created_at: '2026-10-31T09:15:00.000Z' },
    { id: 'n7', recipient_id: '11111111-1111-1111-1111-111111111106', claim_id: '66666666-6666-6666-6666-666666666110', title: 'Settlement completed', message: 'CLM-2026-000110 has been paid.', notification_type: 'PAYMENT', read_flag: false, created_at: '2026-11-20T08:00:00.000Z' },
    { id: 'n8', recipient_id: '11111111-1111-1111-1111-111111111109', claim_id: '66666666-6666-6666-6666-666666666114', title: 'Claim approved', message: 'CLM-2026-000114 is approved for payment.', notification_type: 'CLAIM_UPDATE', read_flag: false, created_at: '2026-07-10T09:00:00.000Z' },
    { id: 'n9', recipient_id: '11111111-1111-1111-1111-111111111110', claim_id: '66666666-6666-6666-6666-666666666115', title: 'Claim received', message: 'CLM-2026-000115 has been added to the review queue.', notification_type: 'CLAIM_UPDATE', read_flag: true, created_at: '2026-05-05T11:30:00.000Z' },
  );
  store.auditLogs.push(
    { id: 'a4', actor_email: 'reviewer@claimsphere.io', service_name: 'claims-service', action: 'REQUEST_CLARIFICATION', resource_type: 'CLAIM', resource_id: 'CLM-2026-000111', created_at: '2026-10-30T10:00:00.000Z' },
    { id: 'a5', actor_email: 'admin@claimsphere.io', service_name: 'hospital-service', action: 'VERIFY_HOSPITAL', resource_type: 'HOSPITAL', resource_id: 'Valley Health Medical Center', created_at: '2026-01-12T12:00:00.000Z' },
    { id: 'a6', actor_email: 'hospital.valley@claimsphere.io', service_name: 'claims-service', action: 'CREATE_CLAIM', resource_type: 'CLAIM', resource_id: 'CLM-2026-000109', created_at: '2026-12-03T10:15:00.000Z' },
    { id: 'a7', actor_email: 'reviewer@claimsphere.io', service_name: 'payment-service', action: 'SETTLE_CLAIM', resource_type: 'CLAIM', resource_id: 'CLM-2026-000110', created_at: '2026-11-20T08:00:00.000Z' },
    { id: 'a8', actor_email: 'hospital.cedar@claimsphere.io', service_name: 'document-service', action: 'UPLOAD_DOCUMENT', resource_type: 'CLAIM', resource_id: 'CLM-2026-000112', created_at: '2026-09-12T08:45:00.000Z' },
    { id: 'a9', actor_email: 'admin@claimsphere.io', service_name: 'policy-service', action: 'CREATE_POLICY', resource_type: 'POLICY', resource_id: 'CS-FAMILY-2026', created_at: '2026-01-01T08:00:00.000Z' },
    { id: 'a10', actor_email: 'reviewer@claimsphere.io', service_name: 'ai-integration-service', action: 'RUN_RISK_ASSESSMENT', resource_type: 'CLAIM', resource_id: 'CLM-2026-000113', created_at: '2026-08-22T18:35:00.000Z' },
    { id: 'a11', actor_email: 'admin@claimsphere.io', service_name: 'hospital-service', action: 'REVIEW_PROVIDER', resource_type: 'HOSPITAL', resource_id: 'Northstar Family Clinic', created_at: '2026-01-02T12:00:00.000Z' }
  );
  return store;
};

const createSeedStore = () => {
  const store = createDemoSeed();
  return {
    ...store,
    documents: store.claims.flatMap((claim) => [
      createSampleDocument(claim),
      ...(claim.category_name === 'Inpatient Hospitalization'
        ? [createSampleDocument(claim, 'Discharge Summary', undefined, `${claim.id}-sample-discharge`)]
        : claim.category_name === 'Diagnostics & Imaging'
        ? [createSampleDocument(claim, 'Diagnostic Report', undefined, `${claim.id}-sample-diagnostics`)]
        : claim.status === 'UNDER_INVESTIGATION'
        ? [createSampleDocument(claim, 'Investigation Summary', undefined, `${claim.id}-sample-investigation`)]
        : []),
    ]),
  };
};

const readStore = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (!stored) return createSeedStore();
    if (stored.version === 6 && Array.isArray(stored.documents)) return stored;

    const defaults = createSeedStore();
    const mergeSeededItems = (seeded: any[], saved: any[] = [], key = 'id') => {
      const savedByKey = new Map(saved.map((item) => [item[key], item]));
      const merged = seeded.map((item) => {
        const existing = savedByKey.get(item[key]);
        savedByKey.delete(item[key]);
        return existing ? { ...item, ...existing } : item;
      });
      return [...merged, ...savedByKey.values()];
    };
    const seededClaims = new Map(defaults.claims.map((claim: any) => [claim.id, claim]));
    const claims = mergeSeededItems(defaults.claims, stored.claims).map((claim: any) => {
      const seededClaim = seededClaims.get(claim.id);
      return seededClaim
        ? {
          ...claim,
          ai_risk_score: seededClaim.ai_risk_score,
          ai_risk_category: seededClaim.ai_risk_category,
          duplicate_flagged: seededClaim.duplicate_flagged,
        }
        : claim;
    });

    return {
      ...defaults,
      ...stored,
      version: 6,
      policies: mergeSeededItems(defaults.policies, stored.policies),
      categories: mergeSeededItems(defaults.categories, stored.categories),
      auditLogs: mergeSeededItems(defaults.auditLogs, stored.auditLogs),
      configs: mergeSeededItems(defaults.configs, stored.configs, 'config_key'),
      users: mergeSeededItems(defaults.users, stored.users),
      hospitals: mergeSeededItems(defaults.hospitals, stored.hospitals),
      patients: mergeSeededItems(defaults.patients, stored.patients),
      myPolicies: mergeSeededItems(defaults.myPolicies, stored.myPolicies),
      claims,
      notifications: mergeSeededItems(defaults.notifications, stored.notifications),
      documents: mergeSeededItems(defaults.documents, stored.documents),
    };
  } catch {
    return createSeedStore();
  }
};

const writeStore = (store: ReturnType<typeof createSeedStore>) => localStorage.setItem(STORE_KEY, JSON.stringify(store));

const demoUserByEmail: Record<string, { id: string; email: string; fullName: string; roles: string[] }> = {
  'patient@claimsphere.io': { id: '11111111-1111-1111-1111-111111111101', email: 'patient@claimsphere.io', fullName: 'Aarav Sharma', roles: ['ROLE_PATIENT'] },
  'hospital@claimsphere.io': { id: '11111111-1111-1111-1111-111111111102', email: 'hospital@claimsphere.io', fullName: 'Metro Care General Hospital', roles: ['ROLE_HOSPITAL'] },
  'reviewer@claimsphere.io': { id: '11111111-1111-1111-1111-111111111103', email: 'reviewer@claimsphere.io', fullName: 'Dr. Elena Vance', roles: ['ROLE_REVIEWER'] },
  'admin@claimsphere.io': { id: '11111111-1111-1111-1111-111111111104', email: 'admin@claimsphere.io', fullName: 'Marcus Sterling', roles: ['ROLE_ADMIN'] },
  'patient.maya@claimsphere.io': { id: '11111111-1111-1111-1111-111111111105', email: 'patient.maya@claimsphere.io', fullName: 'Maya Chen', roles: ['ROLE_PATIENT'] },
  'patient.noah@claimsphere.io': { id: '11111111-1111-1111-1111-111111111106', email: 'patient.noah@claimsphere.io', fullName: 'Noah Williams', roles: ['ROLE_PATIENT'] },
  'hospital.valley@claimsphere.io': { id: '11111111-1111-1111-1111-111111111107', email: 'hospital.valley@claimsphere.io', fullName: 'Valley Health Medical Center', roles: ['ROLE_HOSPITAL'] },
  'hospital.cedar@claimsphere.io': { id: '11111111-1111-1111-1111-111111111108', email: 'hospital.cedar@claimsphere.io', fullName: 'Cedar Grove Medical Center', roles: ['ROLE_HOSPITAL'] },
  'patient.olivia@claimsphere.io': { id: '11111111-1111-1111-1111-111111111109', email: 'patient.olivia@claimsphere.io', fullName: 'Olivia Patel', roles: ['ROLE_PATIENT'] },
  'patient.ethan@claimsphere.io': { id: '11111111-1111-1111-1111-111111111110', email: 'patient.ethan@claimsphere.io', fullName: 'Ethan Brooks', roles: ['ROLE_PATIENT'] },
  'hospital.harbor@claimsphere.io': { id: '11111111-1111-1111-1111-111111111111', email: 'hospital.harbor@claimsphere.io', fullName: 'Harbor Point Regional Hospital', roles: ['ROLE_HOSPITAL'] },
  'hospital.northstar@claimsphere.io': { id: '11111111-1111-1111-1111-111111111112', email: 'hospital.northstar@claimsphere.io', fullName: 'Northstar Family Clinic', roles: ['ROLE_HOSPITAL'] },
};

export const getDemoResponse = (config: InternalAxiosRequestConfig, body: unknown): AxiosResponse => {
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').split('?')[0];
  const params = (config.params || {}) as Record<string, string | undefined>;
  const store = readStore();
  const currentUser = JSON.parse(localStorage.getItem('claimsphere_user') || 'null');
  let data: unknown = null;

  if (method === 'get' && url === '/auth/me') {
    data = currentUser;
  } else if (method === 'post' && url === '/auth/login') {
    const request = body as { email?: string; password?: string };
    const user = demoUserByEmail[String(request.email || '').toLowerCase()];
    if (!user || request.password !== 'ClaimSphere@2026') {
      return { data: { success: false, message: 'Invalid demo email or password' }, status: 401, statusText: 'Unauthorized', headers: {}, config } as AxiosResponse;
    }
    data = { token: 'demo-jwt-token', tokenType: 'Bearer', expiresInMs: 86400000, user };
  } else if (method === 'post' && url === '/auth/register/patient') {
    data = { token: 'demo-jwt-token', tokenType: 'Bearer', expiresInMs: 86400000, user: demoUserByEmail['patient@claimsphere.io'] };
  } else if (method === 'post' && url === '/auth/register/hospital') {
    data = { token: 'demo-jwt-token', tokenType: 'Bearer', expiresInMs: 86400000, user: demoUserByEmail['hospital@claimsphere.io'] };
  } else if (url === '/policies/my') {
    const patient = store.patients.find((item: any) => item.user_id === currentUser?.id) || store.patients[0];
    data = store.myPolicies.filter((policy: any) => policy.patient_id === patient?.id);
  }
  else if (url === '/policies') data = store.policies;
  else if (method === 'get' && /^\/policies\/patient\/[^/]+$/.test(url)) {
    const patientId = url.split('/')[3];
    data = store.myPolicies.filter((policy: any) => policy.patient_id === patientId);
  }
  else if (url === '/categories') data = store.categories;
  else if (url === '/audit-logs') data = store.auditLogs;
  else if (url === '/configs') data = store.configs;
  else if (url === '/users') data = store.users;
  else if (url === '/hospitals') data = store.hospitals.filter((hospital: any) =>
    !params.search || `${hospital.name} ${hospital.city} ${hospital.state}`.toLowerCase().includes(params.search.toLowerCase())
  );
  else if (url === '/hospitals/me') {
    const hospital = store.hospitals.find((item: any) => item.user_id === currentUser?.id) || store.hospitals[0];
    const hospitalClaims = store.claims.filter((claim: any) => claim.hospital_id === hospital.id);
    data = {
      ...hospital,
      totalClaims: hospitalClaims.length,
      clarificationsNeeded: hospitalClaims.filter((claim: any) => claim.status === 'CLARIFICATION_REQUESTED').length,
      settledAmount: hospitalClaims.filter((claim: any) => claim.status === 'SETTLED').reduce((sum: number, claim: any) => sum + Number(claim.approved_amount || 0), 0),
    };
  }
  else if (url === '/patients') data = store.patients.filter((patient: any) =>
    !params.search || `${patient.full_name} ${patient.medical_record_number}`.toLowerCase().includes(params.search.toLowerCase())
  );
  else if (url === '/patients/me') data = store.patients.find((patient: any) => patient.user_id === currentUser?.id) || store.patients[0];
  else if (method === 'get' && /^\/documents\/[^/]+\/download$/.test(url)) {
    const documentId = url.split('/')[2];
    const document = store.documents.find((item: any) => item.id === documentId);
    const claim = store.claims.find((item: any) => item.id === document?.claim_id);
    if (!document || !claim) {
      return { data: { success: false, message: 'Sample document not found' }, status: 404, statusText: 'Not Found', headers: {}, config } as AxiosResponse;
    }
    const pdf = createDemoPdf([
      'ClaimSphere - SYNTHETIC SAMPLE DOCUMENT',
      'NOT A REAL MEDICAL RECORD - FOR DEMONSTRATION ONLY',
      `Document type: ${document.declared_document_type}`,
      `Claim number: ${claim.claim_number}`,
      `Invoice number: ${claim.invoice_number || 'N/A'}`,
      `Patient: ${claim.patient_name}`,
      `Hospital: ${claim.hospital_display_name || 'N/A'}`,
      `Service date: ${claim.service_date}`,
      `Diagnosis: ${claim.diagnosis_description}`,
      `Claimed amount: $${Number(claim.claimed_amount).toFixed(2)}`,
      ...(document.source_filename ? [`Submitted filename: ${document.source_filename}`] : []),
    ]);
    return { data: pdf, status: 200, statusText: 'OK', headers: { 'content-type': 'application/pdf' }, config } as AxiosResponse;
  }
  else if (url === '/claims') {
    const search = (params.search || '').toLowerCase();
    let claims = store.claims as any[];
    if (currentUser?.roles?.includes('ROLE_PATIENT')) {
      const patient = store.patients.find((item: any) => item.user_id === currentUser.id);
      claims = claims.filter((claim) => claim.patient_id === patient?.id);
    } else if (currentUser?.roles?.includes('ROLE_HOSPITAL')) {
      const hospital = store.hospitals.find((item: any) => item.user_id === currentUser.id);
      claims = claims.filter((claim) => claim.hospital_id === hospital?.id);
    }
    data = claims.filter((claim: any) => (
      (!params.status || claim.status === params.status) &&
      (!params.hospitalId || claim.hospital_id === params.hospitalId) &&
      (!params.priority || claim.priority === params.priority) &&
      (!params.riskCategory || claim.ai_risk_category === params.riskCategory) &&
      (!search || [claim.claim_number, claim.patient_name, claim.invoice_number, claim.diagnosis_description]
        .some((value) => String(value || '').toLowerCase().includes(search)))
    ));
  }
  else if (method === 'get' && /^\/claims\/[^/]+$/.test(url)) {
    const claim = store.claims.find((item: any) => item.id === url.split('/')[2]);
    const claimPolicy = store.myPolicies.find((policy: any) => policy.policy_number === claim?.policy_number);
    const documents = store.documents.filter((document: any) => document.claim_id === claim?.id);
    const reviews = claim && !['SUBMITTED', 'UNDER_REVIEW'].includes(claim.status) ? [{
      id: `${claim.id}-review`,
      action: claim.status === 'REJECTED' ? 'REJECT' : claim.status === 'CLARIFICATION_REQUESTED' ? 'REQUEST_CLARIFICATION' : 'APPROVE',
      reviewer_name: 'Dr. Elena Vance',
      remarks: claim.reviewer_remarks || 'Sample review recorded.',
      created_at: claim.submitted_at,
    }] : [];
    data = claim ? {
      ...claim,
      annual_coverage_limit: claimPolicy?.annual_coverage_limit,
      policy_validation_notes: claim.policy_valid ? 'Active policy on the service date.' : 'Policy was inactive on the service date.',
      documents,
      reviews,
      payment: claim.status === 'SETTLED' ? {
        status: 'COMPLETED',
        payment_reference: `DEMO-${claim.claim_number}`,
        net_settlement_amount: Number(claim.approved_amount || 0),
        deductible_applied: Number(claimPolicy?.deductible_amount || 0),
        co_pay_applied: Math.max(0, Number(claim.claimed_amount || 0) - Number(claim.approved_amount || 0)),
      } : null,
      riskAssessment: claim.ai_risk_score === null ? null : {
        risk_score: claim.ai_risk_score,
        risk_category: claim.ai_risk_category,
        model_version: 'demo-xgboost-synthetic-1.0',
        advisory_summary: 'Synthetic demonstration score for reviewer training; human review remains required.',
        detected_indicators: claim.duplicate_flagged ? ['Invoice reference resembles another sample claim.'] : ['Policy and invoice fields are available for review.'],
        shap_explanations: [
          { feature: 'Claimed amount', value: claim.claimed_amount, shap_value: Number(claim.ai_risk_score) / 400, impact: 'INCREASES_RISK', description: 'Sample model contribution from claim amount.' },
          { feature: 'Policy validity', value: claim.policy_valid ? 1 : 0, shap_value: claim.policy_valid ? -0.08 : 0.3, impact: claim.policy_valid ? 'DECREASES_RISK' : 'INCREASES_RISK', description: 'Sample model contribution from policy eligibility.' },
          { feature: 'Duplicate flag', value: claim.duplicate_flagged ? 1 : 0, shap_value: claim.duplicate_flagged ? 0.42 : -0.12, impact: claim.duplicate_flagged ? 'INCREASES_RISK' : 'DECREASES_RISK', description: 'Sample model contribution from duplicate screening.' },
        ],
      },
      duplicates: claim.duplicate_flagged ? [{
        id: `${claim.id}-duplicate`,
        matched_claim_number: 'CLM-2026-000105',
        similarity_score: 0.84,
        match_reason: 'Synthetic invoice reference similarity for demonstration.',
      }] : [],
      statusHistory: [{
        id: `${claim.id}-submitted`,
        to_status: 'SUBMITTED',
        change_reason: 'Claim received',
        changed_at: claim.submitted_at,
      }, ...(claim.status !== 'SUBMITTED' ? [{
        id: `${claim.id}-status`,
        from_status: 'SUBMITTED',
        to_status: claim.status,
        change_reason: claim.reviewer_remarks || 'Sample claim status recorded.',
        changed_at: claim.submitted_at,
      }] : [])],
    } : null;
  }
  else if (url === '/notifications') data = store.notifications.filter((item: any) => !item.recipient_id || item.recipient_id === currentUser?.id);
  else if (url === '/admin/stats') {
    const claims = store.claims as any[];
    const counts = claims.reduce((result: Record<string, number>, claim) => {
      result[claim.status] = (result[claim.status] || 0) + 1;
      return result;
    }, {});
    data = {
      totalUsers: store.users.length,
      totalPatients: store.patients.length,
      totalHospitals: store.hospitals.length,
      totalClaims: claims.length,
      pendingReviewClaims: claims.filter((claim) => ['SUBMITTED', 'UNDER_REVIEW', 'UNDER_INVESTIGATION'].includes(claim.status)).length,
      highRiskClaims: claims.filter((claim) => ['HIGH', 'CRITICAL'].includes(claim.ai_risk_category)).length,
      flaggedDuplicates: claims.filter((claim) => claim.duplicate_flagged).length,
      totalClaimedAmount: claims.reduce((sum, claim) => sum + Number(claim.claimed_amount || 0), 0),
      totalSettledAmount: claims.filter((claim) => claim.status === 'SETTLED').reduce((sum, claim) => sum + Number(claim.approved_amount || 0), 0),
      claimsByStatus: Object.entries(counts).map(([status, count]) => ({ status, count })),
    };
  }
  else if (url === '/ai-integration/stats') {
    const claims = store.claims as any[];
    const documents = store.documents as any[];
    const riskScores = claims.map((claim) => Number(claim.ai_risk_score)).filter(Number.isFinite);
    const documentTypes = documents.reduce((counts: Record<string, number>, document) => {
      const type = document.declared_document_type || 'Other';
      counts[type] = (counts[type] || 0) + 1;
      return counts;
    }, {});
    data = {
      avgProcessingTimeMs: 142,
      avgRiskScore: riskScores.length ? riskScores.reduce((sum, score) => sum + score, 0) / riskScores.length : 0,
      totalOcrDocuments: documents.length,
      avgOcrConfidence: documents.length
        ? documents.reduce((sum, document) => sum + Number(document.ocr_confidence || 0), 0) / documents.length
        : 0,
      documentTypes: Object.entries(documentTypes).map(([doc_type, count]) => ({ doc_type, count })),
    };
  }
  else if (method === 'post' && url === '/policies') {
    const request = body as any;
    store.policies.unshift({ id: crypto.randomUUID(), active: true, ...request });
    data = { id: store.policies[0].id, policyCode: request.policyCode };
  } else if (method === 'post' && url === '/categories') {
    const request = body as any;
    store.categories.push({ id: store.categories.length + 1, active: true, ...request });
    data = { code: String(request.code).toUpperCase() };
  } else if (method === 'post' && url === '/policies/enroll') {
    data = { id: crypto.randomUUID(), policyNumber: `POL-CS-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}` };
  } else if (method === 'put' && url.startsWith('/configs/')) {
    const key = decodeURIComponent(url.split('/configs/')[1]);
    const request = body as { configValue: string; description: string };
    const item = store.configs.find((config: any) => config.config_key === key);
    if (item) item.config_value = request.configValue;
  } else if (method === 'put' && url === '/patients/me') data = body;
  else if (method === 'post' && url === '/claims') {
    const request = body as any;
    const patient = store.patients.find((item: any) => item.id === request.patientId) || store.patients[0];
    const policy = store.myPolicies.find((item: any) => item.id === request.patientPolicyId) || store.myPolicies[0];
    const hospital = store.hospitals.find((item: any) => item.id === request.hospitalId);
    const category = store.categories.find((item: any) => item.id === Number(request.categoryId));
    const claim = {
      id: crypto.randomUUID(),
      claim_number: `CLM-${new Date().getFullYear()}-${String(store.claims.length + 101).padStart(6, '0')}`,
      patient_id: patient?.id,
      patient_name: patient?.full_name || 'Aarav Sharma',
      hospital_id: hospital?.id,
      hospital_display_name: hospital?.name || request.hospitalNameText || 'Out-of-network provider',
      category_id: Number(request.categoryId),
      category_name: category?.name || 'Submitted Category',
      policy_number: policy?.policy_number || 'POL-CS-2026-00941',
      policy_name: policy?.policy_name || 'ClaimSphere Gold Comprehensive',
      invoice_number: request.invoiceNumber || null,
      service_date: request.serviceDate,
      diagnosis_code: request.diagnosisCode || null,
      diagnosis_description: request.diagnosisDescription,
      claimed_amount: Number(request.claimedAmount),
      approved_amount: null,
      priority: request.priority || 'NORMAL',
      status: 'SUBMITTED',
      policy_valid: true,
      duplicate_flagged: false,
      ai_risk_score: null,
      ai_risk_category: 'LOW',
      submitted_at: now(),
      reviewer_remarks: '',
    };
    store.claims.unshift(claim);
    data = claim;
  } else if (method === 'post' && url === '/documents/upload') {
    const formData = body instanceof FormData ? body : null;
    const claimId = String(formData?.get('claimId') || '');
    const claim = store.claims.find((item: any) => item.id === claimId);
    const file = formData?.get('file');
    if (!claim || !(file instanceof File)) {
      throw new Error('A claim and document file are required');
    }
    const documentType = String(formData?.get('declaredDocumentType') || 'Medical Bill');
    const document = createSampleDocument(claim, documentType, file.name, crypto.randomUUID());
    store.documents.unshift(document);
    data = document;
  } else if (/^\/claims\/[^/]+\/(trigger-ai|review|clarify-response)$/.test(url)) {
    data = { processed: true };
  } else if (method === 'post' && url === '/users') data = { id: crypto.randomUUID(), ...(body as object) };
  else if (method === 'post' && url === '/patients') data = { id: crypto.randomUUID(), ...(body as object) };

  writeStore(store);
  return { data: { success: true, message: 'OK', data }, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
};
