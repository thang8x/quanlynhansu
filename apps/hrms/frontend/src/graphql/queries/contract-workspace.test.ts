import { describe, expect, it } from 'vitest';
import { buildSchema, validate } from 'graphql';
import schemaText from '../../../docs/contract-workspace-schema.graphql?raw';
import {
  CONTRACT_EMPLOYEES,
  CONTRACT_EMPLOYEE_PAGE,
  CONTRACT_STATISTICS,
  CONTRACT_DASHBOARD,
  CONTRACT_LIST,
  CONTRACT_DETAIL,
  EMPLOYEE_CONTRACT_HISTORY,
  CONTRACT_EXPIRY,
} from './contracts';
const schema = buildSchema(schemaText);
describe('contract workspace matches exported backend schema', () => {
  for (const [name, document] of Object.entries({
    CONTRACT_EMPLOYEES,
    CONTRACT_EMPLOYEE_PAGE,
    CONTRACT_STATISTICS,
    CONTRACT_DASHBOARD,
    CONTRACT_LIST,
    CONTRACT_DETAIL,
    EMPLOYEE_CONTRACT_HISTORY,
    CONTRACT_EXPIRY,
  }))
    it(name, () => {
      expect(validate(schema, document).map((e) => e.message)).toEqual([]);
    });
});
