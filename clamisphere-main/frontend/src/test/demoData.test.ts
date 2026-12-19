import { beforeEach, describe, expect, it } from 'vitest';
import { InternalAxiosRequestConfig } from 'axios';
import { getDemoResponse } from '../api/demoMode';

const config = (method: string, url: string) =>
  ({ method, url, headers: {} }) as InternalAxiosRequestConfig;

describe('ClaimSphere demo dataset', () => {
  beforeEach(() => localStorage.clear());

  it('seeds lifecycle, user, hospital, policy, and document examples for the dashboards', () => {
    const stats = getDemoResponse(config('get', '/admin/stats'), undefined).data.data;
    const aiStats = getDemoResponse(config('get', '/ai-integration/stats'), undefined).data.data;

    expect(stats.totalClaims).toBe(300);
    expect(stats.totalPatients).toBe(5);
    expect(stats.totalHospitals).toBe(5);
    expect(stats.claimsByStatus.length).toBeGreaterThan(5);
    expect(stats.highRiskClaims).toBeGreaterThan(0);
    expect(stats.highRiskClaims).toBeLessThan(stats.totalClaims / 10);
    expect(stats.flaggedDuplicates).toBeGreaterThan(0);
    expect(stats.flaggedDuplicates).toBeLessThan(stats.totalClaims / 10);
    expect(aiStats.totalOcrDocuments).toBeGreaterThan(stats.totalClaims);
    expect(aiStats.documentTypes.length).toBeGreaterThan(1);
  });

  it('upgrades saved demo data to 300 seeded claims without dropping user records', () => {
    localStorage.setItem('claimsphere_demo_store', JSON.stringify({
      version: 5,
      claims: [{
        id: 'saved-user-claim',
        claim_number: 'CLM-SAVED-000001',
        status: 'SUBMITTED',
        claimed_amount: 500,
        approved_amount: null,
        ai_risk_score: null,
        ai_risk_category: 'LOW',
        duplicate_flagged: false,
      }],
    }));

    const stats = getDemoResponse(config('get', '/admin/stats'), undefined).data.data;
    const savedStore = JSON.parse(localStorage.getItem('claimsphere_demo_store') || '{}');

    expect(stats.totalClaims).toBe(301);
    expect(savedStore.version).toBe(6);
    expect(savedStore.claims.some((claim: any) => claim.id === 'saved-user-claim')).toBe(true);
  });

  it('returns only the signed-in patient or hospital records in their portal', () => {
    localStorage.setItem('claimsphere_user', JSON.stringify({
      id: '11111111-1111-1111-1111-111111111105',
      roles: ['ROLE_PATIENT'],
    }));
    const patientClaims = getDemoResponse(config('get', '/claims'), undefined).data.data;
    expect(patientClaims).toHaveLength(60);
    expect(patientClaims.every((claim: any) => claim.patient_name === 'Maya Chen')).toBe(true);

    localStorage.setItem('claimsphere_user', JSON.stringify({
      id: '11111111-1111-1111-1111-111111111107',
      roles: ['ROLE_HOSPITAL'],
    }));
    const hospitalClaims = getDemoResponse(config('get', '/claims'), undefined).data.data;
    const hospital = getDemoResponse(config('get', '/hospitals/me'), undefined).data.data;
    expect(hospitalClaims).toHaveLength(60);
    expect(hospitalClaims.every((claim: any) => claim.hospital_id === hospital.id)).toBe(true);
    expect(hospital.clarificationsNeeded).toBe(
      hospitalClaims.filter((claim: any) => claim.status === 'CLARIFICATION_REQUESTED').length
    );
  });

  it('provides reviewer risk, duplicate, timeline, and settlement data', () => {
    const detail = getDemoResponse(
      config('get', '/claims/66666666-6666-6666-6666-666666666613'),
      undefined
    ).data.data;

    expect(detail.riskAssessment.shap_explanations).toHaveLength(3);
    expect(detail.duplicates).toHaveLength(1);
    expect(detail.statusHistory).toHaveLength(2);
    expect(detail.documents.length).toBeGreaterThan(1);
  });
});
