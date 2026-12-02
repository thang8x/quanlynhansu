import { describe, expect, it } from 'vitest';
import { buildSchema, validate } from 'graphql';
import schemaText from '../../../docs/recruitment-schema.graphql?raw';
import * as documents from './recruitment.documents';

const schema = buildSchema(schemaText);
describe('recruitment operations match the local backend schema', () => {
  for (const [name, document] of Object.entries(documents)) {
    it(name, () => {
      expect(validate(schema, document).map((error) => error.message)).toEqual([]);
    });
  }
});
