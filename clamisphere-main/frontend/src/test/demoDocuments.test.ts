import { beforeEach, describe, expect, it } from 'vitest';
import { InternalAxiosRequestConfig } from 'axios';
import { getDemoResponse } from '../api/demoMode';

const config = (method: string, url: string) =>
  ({ method, url, headers: {} }) as InternalAxiosRequestConfig;

const readBlobText = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });

describe('ClaimSphere demo documents', () => {
  beforeEach(() => localStorage.clear());

  it('seeds downloadable, clearly marked sample PDFs for existing claims', async () => {
    const claimsResponse = getDemoResponse(config('get', '/claims'), undefined);
    const claim = claimsResponse.data.data[0];
    const detailResponse = getDemoResponse(config('get', `/claims/${claim.id}`), undefined);
    const document = detailResponse.data.data.documents[0];
    const pdfResponse = getDemoResponse(config('get', `/documents/${document.id}/download`), undefined);

    expect(document.original_filename).toMatch(/\.pdf$/i);
    expect(document.content_type).toBe('application/pdf');
    expect(document.demo_generated).toBe(true);
    expect(pdfResponse.data).toBeInstanceOf(Blob);
    const pdfText = await readBlobText(pdfResponse.data);
    expect(pdfText).toContain('%PDF-1.4');
    expect(pdfText).toContain('NOT A REAL MEDICAL RECORD');
  });

  it('accepts a demo upload and makes its generated PDF available on the claim', async () => {
    const claimsResponse = getDemoResponse(config('get', '/claims'), undefined);
    const claim = claimsResponse.data.data[0];
    const formData = new FormData();
    formData.append('claimId', claim.id);
    formData.append('declaredDocumentType', 'Diagnostic Report');
    formData.append('file', new File(['sample upload'], 'scan.png', { type: 'image/png' }));

    const uploadResponse = getDemoResponse(config('post', '/documents/upload'), formData);
    const uploadedDocument = uploadResponse.data.data;
    const detailResponse = getDemoResponse(config('get', `/claims/${claim.id}`), undefined);
    const pdfResponse = getDemoResponse(config('get', `/documents/${uploadedDocument.id}/download`), undefined);

    expect(uploadedDocument.original_filename).toMatch(/\.pdf$/i);
    expect(detailResponse.data.data.documents).toContainEqual(expect.objectContaining({
      id: uploadedDocument.id,
      declared_document_type: 'Diagnostic Report',
    }));
    expect(pdfResponse.data).toBeInstanceOf(Blob);
    expect(await readBlobText(pdfResponse.data)).toContain('Submitted filename: scan.png');
  });
});
