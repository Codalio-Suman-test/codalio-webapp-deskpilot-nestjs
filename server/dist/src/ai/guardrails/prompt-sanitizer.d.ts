export declare function stripPromptInjection(input: string): string;
export declare function redactSensitiveData(input: string): string;
export declare function sanitizeUntrustedText(raw: unknown, maxLength?: number): string;
export declare function wrapCustomerInquiry(sanitized: string): string;
