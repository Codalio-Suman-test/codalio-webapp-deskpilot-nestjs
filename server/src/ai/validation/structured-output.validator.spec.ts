import { StructuredOutputValidator } from './structured-output.validator';
import { AiOutputError } from '../provider/ai-provider.error';

const categorizationSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  type: 'object',
  additionalProperties: false,
  required: ['suggested_category_id', 'confidence', 'reasoning'],
  properties: {
    suggested_category_id: { type: ['string', 'null'] },
    confidence: { type: 'number', minimum: 0, maximum: 1 },
    reasoning: { type: 'string', maxLength: 280 },
  },
};

describe('StructuredOutputValidator (Ajv)', () => {
  const validator = new StructuredOutputValidator();

  it('accepts a payload that conforms to the full schema', () => {
    const result = validator.validate(categorizationSchema, {
      suggested_category_id: '2',
      confidence: 0.91,
      reasoning: 'Mentions an invoice dispute.',
    });
    expect(result.valid).toBe(true);
  });

  it('accepts a null suggested_category_id', () => {
    expect(
      validator.validate(categorizationSchema, {
        suggested_category_id: null,
        confidence: 0.1,
        reasoning: 'Too vague to classify.',
      }).valid,
    ).toBe(true);
  });

  it('rejects a numeric suggested_category_id (schema type is string|null)', () => {
    expect(
      validator.validate(categorizationSchema, {
        suggested_category_id: 2,
        confidence: 0.9,
        reasoning: 'x',
      }).valid,
    ).toBe(false);
  });

  it('rejects extra properties (additionalProperties: false)', () => {
    const result = validator.validate(categorizationSchema, {
      suggested_category_id: '2',
      confidence: 0.9,
      reasoning: 'x',
      injected: true,
    });
    expect(result.valid).toBe(false);
  });

  it('rejects out-of-range confidence and over-long reasoning', () => {
    expect(
      validator.validate(categorizationSchema, {
        suggested_category_id: '2',
        confidence: 1.4,
        reasoning: 'x',
      }).valid,
    ).toBe(false);
    expect(
      validator.validate(categorizationSchema, {
        suggested_category_id: '2',
        confidence: 0.5,
        reasoning: 'x'.repeat(281),
      }).valid,
    ).toBe(false);
  });

  it('rejects missing required fields and throws via assertValid', () => {
    const result = validator.validate(categorizationSchema, {
      confidence: 0.5,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(() =>
      validator.assertValid(categorizationSchema, { confidence: 0.5 }),
    ).toThrow(AiOutputError);
  });
});
