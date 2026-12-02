import { gql } from '@apollo/client/core';
import { apolloClient } from '@/services/graphql/apollo';
import { privateApi } from '@/services/api/privateApi';
import { ApiError } from '@/services/api/apiErrorHandler';
import { tokenService } from '@/services/auth/token.service';
import type { EmailConfig, EmailConfigInput, EmailTemplate, EmailTemplateInput } from './email-settings.model';
import { validateConfig, validateTemplate } from './email-settings.model';

export class EmailSettingsError extends Error {
  constructor(public code: string, public status = 0) { super(code); }
}

const templateFields = `
  id
  isActive
  maKenh
  maMau
  noiDung
  phienBan
  tenMau
  tieuDe
`;

export const EMAIL_TEMPLATES = gql`
  query DanhSachMauThongBao($page: Int!, $pageSize: Int!) {
    danhSachMauThongBao(page: $page, pageSize: $pageSize) {
      ${templateFields}
    }
  }
`;

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const url = new URL(`/api/notifications/${path}`, new URL(import.meta.env.VITE_API_URL || '/graphql', window.location.origin));
  return privateApi(async () => {
    const token = tokenService.get();
    const response = await fetch(url, {
      method,
      credentials: 'include',
      cache: 'no-store',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        Accept: 'application/json',
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (response.status === 401) throw new ApiError(401);
    if (response.status === 409) throw new EmailSettingsError('CONFLICT', 409);
    if (response.status === 204 && method === 'DELETE') return undefined as T;
    const result = await response.json().catch(() => null) as { isResults?: boolean; message?: string; data?: T } | null;
    if (method === 'DELETE' && result?.isResults === true) return result.data as T;
    if (!response.ok || result?.isResults !== true || result.data === undefined)
      throw new EmailSettingsError(result?.message || (response.status === 403 ? 'FORBIDDEN' : response.status === 429 ? 'RATE_LIMIT' : 'REQUEST_FAILED'), response.status);
    return result.data;
  });
}

const normalizeConfig = (value: EmailConfig): EmailConfig => ({ ...value, id: String(value.id) });
const normalizeTemplate = (value: EmailTemplate): EmailTemplate => ({ ...value, id: String(value.id) });

export async function loadEmailConfig() {
  const data = await request<EmailConfig[]>('config?maKenh=EMAIL');
  if (!Array.isArray(data)) throw new EmailSettingsError('INVALID_RESPONSE');
  return data.map(normalizeConfig);
}

export async function loadEmailConfigById(id: string) {
  if (!id.trim() || id.length > 200) throw new EmailSettingsError('VALIDATION_ERROR');
  const data = await request<EmailConfig>(`config/${encodeURIComponent(id)}`);
  if (!data?.id || !data.rowVersion) throw new EmailSettingsError('INVALID_RESPONSE');
  return normalizeConfig(data);
}

function configPayload(input: EmailConfigInput) {
  return {
    maKenh: 'EMAIL',
    senderEmail: input.senderEmail.trim(),
    senderName: input.senderName?.trim() || null,
    batchSize: input.batchSize,
    maxRetry: input.maxRetry,
    delayBetweenMessagesMs: input.delayBetweenMessagesMs,
    isEnabled: input.isEnabled,
  };
}

export async function saveEmailConfig(input: EmailConfigInput, id: string | null = null) {
  if (Object.keys(validateConfig(input)).length) throw new EmailSettingsError('VALIDATION_ERROR');
  if (id !== null && (!id.trim() || id.length > 200)) throw new EmailSettingsError('VALIDATION_ERROR');
  if (id !== null && (!input.rowVersion || !/^[A-Za-z0-9+/]{10}[AEIMQUYcgkosw048]=$/.test(input.rowVersion)))
    throw new EmailSettingsError('CONFLICT');
  const body = {
    ...configPayload(input),
    ...(id === null ? {} : { expectedRowVersion: input.rowVersion }),
  };
  const result = await request<EmailConfig>(
    id === null ? 'config' : `config/${encodeURIComponent(id)}`,
    id === null ? 'POST' : 'PUT',
    body,
  );
  if (!result?.id || !result.rowVersion) throw new EmailSettingsError('INVALID_RESPONSE');
  return normalizeConfig(result);
}

export async function deleteEmailConfig(id: string) {
  if (!id.trim() || id.length > 200) throw new EmailSettingsError('VALIDATION_ERROR');
  await request<unknown>(`config/${encodeURIComponent(id)}`, 'DELETE');
}

export async function loadEmailTemplates(page = 1, pageSize = 50) {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 200)
    throw new EmailSettingsError('VALIDATION_ERROR');
  const { data } = await apolloClient.query<{ danhSachMauThongBao: EmailTemplate[] | null }>({
    query: EMAIL_TEMPLATES,
    variables: { page, pageSize },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  const rows = data?.danhSachMauThongBao;
  if (!Array.isArray(rows)) throw new EmailSettingsError('INVALID_RESPONSE');
  return rows.map(normalizeTemplate);
}

export async function saveEmailTemplate(input: EmailTemplateInput) {
  if (Object.keys(validateTemplate(input)).length) throw new EmailSettingsError('VALIDATION_ERROR');
  const mutation = gql`mutation TaoPhienBanMauThongBao {
    taoPhienBanMauThongBao(input: {
      maMau: ${JSON.stringify(input.maMau.trim())}
      noiDung: ${JSON.stringify(input.noiDung)}
      tenMau: ${JSON.stringify(input.tenMau.trim())}
      tieuDe: ${JSON.stringify(input.tieuDe.trim())}
    }) {
      ${templateFields}
    }
  }`;
  const { data } = await apolloClient.mutate<{ taoPhienBanMauThongBao: EmailTemplate | null }>({
    mutation,
    errorPolicy: 'none',
  });
  const result = data?.taoPhienBanMauThongBao;
  if (!result?.id) throw new EmailSettingsError('INVALID_RESPONSE');
  return normalizeTemplate(result);
}
