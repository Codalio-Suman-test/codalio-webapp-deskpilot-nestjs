import { Injectable } from '@nestjs/common';
import Ajv, { type ValidateFunction } from 'ajv';
import { AiOutputError } from '../provider/ai-provider.error';

export interface SchemaValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates model-controlled output against the full JSON Schema shipped in
 * `ai/<slug>/schema.json` (types, required fields, nested objects, enums,
 * numeric/string bounds and additionalProperties) with a real JSON Schema
 * validator (Ajv).
 */
@Injectable()
export class StructuredOutputValidator {
  validate(
    schema: Record<string, unknown>,
    payload: unknown,
  ): SchemaValidationResult {
    const validate = this.compile(schema);
    const valid = validate(payload) === true;
    if (valid) {
      return { valid: true, errors: [] };
    }
    const errors = (validate.errors ?? []).map((error) => {
      const location = error.instancePath || '/';
      return `${location} ${error.message ?? 'is invalid'}`.trim();
    });
    return { valid: false, errors };
  }

  /** Throws `AiOutputError` when the payload does not conform to the schema. */
  assertValid(schema: Record<string, unknown>, payload: unknown): void {
    const result = this.validate(schema, payload);
    if (!result.valid) {
      throw new AiOutputError(
        `AI output failed schema validation: ${result.errors
          .slice(0, 5)
          .join('; ')}`,
      );
    }
  }

  private compile(schema: Record<string, unknown>): ValidateFunction {
    try {
      const ajv = new Ajv({ allErrors: true, strict: false });
      return ajv.compile(schema);
    } catch (error: any) {
      throw new AiOutputError(
        `AI output schema is invalid: ${error?.message ?? 'compile error'}`,
      );
    }
  }
}
