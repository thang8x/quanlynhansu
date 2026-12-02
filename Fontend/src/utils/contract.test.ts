import { describe, expect, it } from 'vitest';
import {
  getContractActions,
  nextContractStatus,
  normalizeContractStatus,
} from './contract';

describe('contract status workflow', () => {
  it('normalizes legacy and enum statuses', () => {
    expect(normalizeContractStatus('1')).toBe('DRAFT');
    expect(normalizeContractStatus('PENDING')).toBe('PENDING');
    expect(normalizeContractStatus('6')).toBe('UNACTIVE');
  });

  it('only permits the sequential DRAFT to ACTIVE flow', () => {
    expect(getContractActions('DRAFT').review).toBe(true);
    expect(getContractActions('DRAFT').sign).toBe(false);
    expect(nextContractStatus('DRAFT', 'review')).toBe('PENDING');
    expect(nextContractStatus('PENDING', 'sign')).toBe('SIGNED');
    expect(nextContractStatus('SIGNED', 'activate')).toBe('ACTIVE');
  });

  it('rejects skipped transitions', () => {
    expect(() => nextContractStatus('DRAFT', 'sign')).toThrow();
  });
});
