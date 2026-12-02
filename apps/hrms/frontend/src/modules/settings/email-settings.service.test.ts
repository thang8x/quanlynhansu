import { beforeEach, expect, it, vi } from 'vitest';
import { print } from 'graphql';

const api = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock('@/services/graphql/apollo', () => ({ apolloClient: api }));
vi.mock('@/services/api/privateApi', () => ({ privateApi: (request: () => Promise<unknown>) => request() }));
vi.mock('@/services/auth/token.service', () => ({ tokenService: { get: () => 'test-token' } }));

import {
  deleteEmailConfig,
  EMAIL_TEMPLATES,
  loadEmailConfig,
  loadEmailConfigById,
  loadEmailTemplates,
  saveEmailConfig,
  saveEmailTemplate,
} from './email-settings.service';
import { configDefaults } from './email-settings.model';

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal('window', { location: { origin: 'https://hrms.example.test' } });
  vi.stubGlobal('fetch', vi.fn());
});

it('loads notification templates from the supplied GraphQL query and normalizes IDs', async () => {
  api.query.mockResolvedValue({
    data: {
      danhSachMauThongBao: [{
        id: 42,
        isActive: true,
        maKenh: 'EMAIL',
        maMau: 'WELCOME',
        noiDung: '<p>Hello</p>',
        phienBan: 3,
        tenMau: 'Welcome',
        tieuDe: 'Welcome',
      }],
    },
  });

  const rows = await loadEmailTemplates(2, 50);

  expect(rows[0].id).toBe('42');
  expect(rows[0].noiDung).toBe('<p>Hello</p>');
  expect(api.query).toHaveBeenCalledWith({
    query: EMAIL_TEMPLATES,
    variables: { page: 2, pageSize: 50 },
    fetchPolicy: 'no-cache',
    errorPolicy: 'none',
  });
  for (const field of ['id', 'isActive', 'maKenh', 'maMau', 'noiDung', 'phienBan', 'tenMau', 'tieuDe'])
    expect(print(EMAIL_TEMPLATES)).toContain(field);
});

it('creates a template version through GraphQL with escaped input values', async () => {
  api.mutate.mockResolvedValue({
    data: {
      taoPhienBanMauThongBao: {
        id: '7',
        isActive: true,
        maKenh: 'EMAIL',
        maMau: 'WELCOME',
        noiDung: '<p>Say "hello"</p>',
        phienBan: 4,
        tenMau: 'Welcome',
        tieuDe: 'Hello',
      },
    },
  });
  const input = {
    maMau: 'WELCOME',
    noiDung: '<p>Say "hello"</p>',
    tenMau: 'Welcome',
    tieuDe: 'Hello',
  };

  const saved = await saveEmailTemplate(input);

  expect(saved.phienBan).toBe(4);
  const call = api.mutate.mock.calls[0][0];
  const text = print(call.mutation);
  expect(text).toContain(`maMau: ${JSON.stringify(input.maMau)}`);
  expect(text).toContain(`noiDung: ${JSON.stringify(input.noiDung)}`);
  expect(text).toContain('taoPhienBanMauThongBao');
  expect(call.errorPolicy).toBe('none');
});

const config = {
  id: 5,
  maKenh: 'EMAIL',
  provider: 'GMAIL_SMTP',
  senderEmail: 'sender@example.com',
  senderName: 'HR',
  smtpHost: 'smtp.example.com',
  smtpPort: 587,
  useStartTls: true,
  batchSize: 20,
  maxRetry: 3,
  delayBetweenMessagesMs: 1000,
  isEnabled: true,
  rowVersion: 'AQIDBAUGBwg=',
};
const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ isResults: true, data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

it('lists EMAIL configurations and loads current details by ID', async () => {
  vi.mocked(fetch)
    .mockResolvedValueOnce(jsonResponse([config]))
    .mockResolvedValueOnce(jsonResponse(config));

  expect(await loadEmailConfig()).toEqual([{ ...config, id: '5' }]);
  expect(await loadEmailConfigById('5')).toEqual({ ...config, id: '5' });
  expect(fetch).toHaveBeenNthCalledWith(
    1,
    new URL('https://hrms.example.test/api/notifications/config?maKenh=EMAIL'),
    expect.objectContaining({ method: 'GET', cache: 'no-store' }),
  );
  expect(fetch).toHaveBeenNthCalledWith(
    2,
    new URL('https://hrms.example.test/api/notifications/config/5'),
    expect.objectContaining({ method: 'GET' }),
  );
});

it('creates configurations with POST and updates by ID with expectedRowVersion', async () => {
  vi.mocked(fetch)
    .mockResolvedValueOnce(jsonResponse(config))
    .mockResolvedValueOnce(jsonResponse(config));
  const input = { ...configDefaults(), senderEmail: 'sender@example.com' };

  await saveEmailConfig(input);
  const createRequest = vi.mocked(fetch).mock.calls[0];
  expect(createRequest[1]?.method).toBe('POST');
  expect(JSON.parse(String(createRequest[1]?.body))).toEqual({
    maKenh: 'EMAIL',
    senderEmail: 'sender@example.com',
    senderName: null,
    batchSize: 20,
    maxRetry: 3,
    delayBetweenMessagesMs: 1000,
    isEnabled: false,
  });

  await saveEmailConfig({ ...input, rowVersion: config.rowVersion }, '5');
  const updateRequest = vi.mocked(fetch).mock.calls[1];
  expect(updateRequest[0]).toEqual(new URL('https://hrms.example.test/api/notifications/config/5'));
  expect(updateRequest[1]?.method).toBe('PUT');
  expect(JSON.parse(String(updateRequest[1]?.body))).toMatchObject({
    expectedRowVersion: config.rowVersion,
    maKenh: 'EMAIL',
  });
});

it('deletes configurations and surfaces stale row-version conflicts', async () => {
  vi.mocked(fetch)
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 409 }));

  await expect(deleteEmailConfig('5')).resolves.toBeUndefined();
  expect(vi.mocked(fetch).mock.calls[0][1]?.method).toBe('DELETE');
  await expect(saveEmailConfig({
    ...configDefaults(),
    senderEmail: 'sender@example.com',
    rowVersion: config.rowVersion,
  }, '5')).rejects.toMatchObject({ code: 'CONFLICT', status: 409 });
});

it('rejects invalid input and malformed GraphQL responses', async () => {
  await expect(saveEmailTemplate({ maMau: '', tenMau: '', tieuDe: '', noiDung: '' })).rejects.toThrow();
  await expect(loadEmailTemplates(0, 50)).rejects.toThrow();
  expect(api.mutate).not.toHaveBeenCalled();

  api.query.mockResolvedValue({ data: { danhSachMauThongBao: null } });
  await expect(loadEmailTemplates()).rejects.toThrow('INVALID_RESPONSE');
  api.mutate.mockResolvedValue({ data: { taoPhienBanMauThongBao: null } });
  await expect(saveEmailTemplate({
    maMau: 'WELCOME',
    tenMau: 'Welcome',
    tieuDe: 'Hello',
    noiDung: '<p>Content</p>',
  })).rejects.toThrow('INVALID_RESPONSE');
});
