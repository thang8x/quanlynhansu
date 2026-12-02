export interface EmailConfig {
  id: string;
  maKenh: string;
  provider: string;
  senderEmail: string | null;
  senderName: string | null;
  smtpHost: string | null;
  smtpPort: number | null;
  useStartTls: boolean;
  batchSize: number;
  maxRetry: number;
  delayBetweenMessagesMs: number;
  isEnabled: boolean;
  rowVersion: string;
}
export interface EmailConfigInput {
  senderEmail: string;
  senderName: string | null;
  batchSize: number;
  maxRetry: number;
  delayBetweenMessagesMs: number;
  isEnabled: boolean;
  rowVersion: string | null;
}
export interface EmailTemplate {
  id: string;
  maMau: string;
  maKenh: string;
  tenMau: string;
  tieuDe: string | null;
  noiDung: string;
  phienBan: number;
  isActive: boolean;
}
export interface EmailTemplateInput {
  maMau: string;
  tenMau: string;
  tieuDe: string;
  noiDung: string;
}
export const emailCapabilities = Object.freeze({
  deleteConfig: true,
  deleteTemplate: false,
  templateSaveCreatesVersion: true,
  colorHtmlPersistence: false,
});
export const configDefaults = (): EmailConfigInput => ({
  senderEmail: '', senderName: '', batchSize: 20, maxRetry: 3,
  delayBetweenMessagesMs: 1000, isEnabled: false, rowVersion: null,
});
export function configInput(value: EmailConfig): EmailConfigInput {
  return {
    senderEmail: value.senderEmail || '', senderName: value.senderName || '',
    batchSize: value.batchSize, maxRetry: value.maxRetry,
    delayBetweenMessagesMs: value.delayBetweenMessagesMs, isEnabled: value.isEnabled,
    rowVersion: value.rowVersion,
  };
}
export type ValidationErrors = Record<string, string>;
export function validateConfig(value: EmailConfigInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value.senderEmail.trim()) || value.senderEmail.trim().length > 256)
    errors.senderEmail = 'emailSettings.validation.email';
  if ((value.senderName?.length || 0) > 200 || /[\r\n]/.test(value.senderName || ''))
    errors.senderName = 'emailSettings.validation.senderName';
  for (const [key, min, max] of [['batchSize',1,1000], ['maxRetry',0,20], ['delayBetweenMessagesMs',0,60000]] as const)
    if (!Number.isInteger(value[key]) || value[key] < min || value[key] > max)
      errors[key] = `emailSettings.validation.${key}`;
  return errors;
}
export function validateTemplate(value: EmailTemplateInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(value.maMau.trim())) errors.maMau = 'emailSettings.validation.code';
  if (!value.tenMau.trim() || value.tenMau.length > 200) errors.tenMau = 'emailSettings.validation.templateName';
  if (!value.tieuDe.trim() || value.tieuDe.length > 300 || /[\r\n]/.test(value.tieuDe)) errors.tieuDe = 'emailSettings.validation.subject';
  if (!value.noiDung.trim() || !value.noiDung.replace(/<[^>]*>/g, '').replace(/&nbsp;|&#160;/gi, '').trim() || value.noiDung.length > 100000)
    errors.noiDung = 'emailSettings.validation.html';
  return errors;
}
/** Quill emits HTML line breaks; the existing API accepts XHTML fragments. Keep all formatting. */
export function normalizeTemplateHtml(value: string) {
  return value.replace(/<(br|hr)\s*\/?>/gi, '<$1 />').replace(/&nbsp;/gi, '&#160;');
}
export function emailPreviewDocument(html: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"><style>body{font-family:Arial,sans-serif;line-height:1.6;padding:24px;color:#1e293b;overflow-wrap:anywhere}table{border-collapse:collapse;max-width:100%}img{max-width:100%}</style></head><body>${html}</body></html>`;
}
