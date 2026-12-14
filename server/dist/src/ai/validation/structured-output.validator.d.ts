export interface SchemaValidationResult {
    valid: boolean;
    errors: string[];
}
export declare class StructuredOutputValidator {
    validate(schema: Record<string, unknown>, payload: unknown): SchemaValidationResult;
    assertValid(schema: Record<string, unknown>, payload: unknown): void;
    private compile;
}
