export const BUCKETS = {
  AUDITS:   'audits',
  REPORTS:  'reports',
  INVOICES: 'invoices',
  LOGOS:    'logos',
} as const;

export type Bucket = (typeof BUCKETS)[keyof typeof BUCKETS];

export type StorageRef = { bucket: Bucket; path: string };

export function checklistPhotoPath(
  tenantId: string, outletId: string, auditId: string,
  checklistItemId: string, filename: string,
): string {
  return `${tenantId}/${outletId}/${auditId}/checklist/${checklistItemId}/${filename}`;
}

export function observationPhotoPath(
  tenantId: string, outletId: string, auditId: string,
  observationId: string, filename: string,
): string {
  return `${tenantId}/${outletId}/${auditId}/observations/${observationId}/${filename}`;
}

export function auditReportPath(
  tenantId: string, outletId: string, auditId: string,
): string {
  return `${tenantId}/${outletId}/${auditId}/report.pdf`;
}

export function invoiceRawImagePath(
  tenantId: string, outletId: string, invoiceId: string, filename: string,
): string {
  return `${tenantId}/${outletId}/invoices/${invoiceId}/raw/${filename}`;
}

export function tenantLogoPath(tenantId: string, ext: string): string {
  return `${tenantId}/logo.${ext}`;
}

export function brandLogoPath(tenantId: string, brandId: string, ext: string): string {
  return `${tenantId}/brands/${brandId}/logo.${ext}`;
}

// Ref helpers — returns bucket + path together so you never mix them up
export const storageRef = {
  checklistPhoto: (tenantId: string, outletId: string, auditId: string, checklistItemId: string, filename: string): StorageRef => ({
    bucket: BUCKETS.AUDITS,
    path: checklistPhotoPath(tenantId, outletId, auditId, checklistItemId, filename),
  }),
  observationPhoto: (tenantId: string, outletId: string, auditId: string, observationId: string, filename: string): StorageRef => ({
    bucket: BUCKETS.AUDITS,
    path: observationPhotoPath(tenantId, outletId, auditId, observationId, filename),
  }),
  auditReport: (tenantId: string, outletId: string, auditId: string): StorageRef => ({
    bucket: BUCKETS.REPORTS,
    path: auditReportPath(tenantId, outletId, auditId),
  }),
  invoiceRawImage: (tenantId: string, outletId: string, invoiceId: string, filename: string): StorageRef => ({
    bucket: BUCKETS.INVOICES,
    path: invoiceRawImagePath(tenantId, outletId, invoiceId, filename),
  }),
};