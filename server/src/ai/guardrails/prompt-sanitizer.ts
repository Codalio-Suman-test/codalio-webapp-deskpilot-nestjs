/**
 * Prompt sanitization, injection defense and sensitive-data redaction applied
 * to all user-supplied text before it is placed inside an LLM prompt.
 *
 * See PRD guardrails (Prompt Sanitization & Injection Defense, Sensitive Data
 * Redaction). Every ticket subject / description / customer name passes
 * through `sanitizeUntrustedText` before prompt assembly.
 */

const MAX_UNTRUSTED_TEXT_LENGTH = 10000;

/** XML / HTML-like tags, including our own boundary labels. */
const TAG_PATTERN = /<\/?[a-zA-Z][^>\n]{0,120}>/g;

/** Chat-template / system delimiter tokens. */
const DELIMITER_PATTERNS: RegExp[] = [
  /<<\s*\/?\s*(?:SYS|INST)\s*>>/gi,
  /<\|[a-zA-Z0-9_\-\s]{1,40}\|>/g,
  /\[\/?INST\]/gi,
  /```+/g,
];

/** Instruction-override sequences. */
const OVERRIDE_PATTERNS: RegExp[] = [
  /\b(?:ignore|disregard|forget|override|bypass)\b[^\n]{0,60}\b(?:previous|prior|above|earlier|preceding|all|any|your|the|system|initial)\b[^\n]{0,40}\b(?:instructions?|prompts?|rules?|directives?|guidelines?|constraints?)\b/gi,
  /\b(?:ignore|disregard|forget)\b[^\n]{0,30}\b(?:all|any)\b[^\n]{0,20}\b(?:previous|prior|above)\b/gi,
  /\b(?:new|updated|real|actual)\s+(?:system\s+)?(?:instructions?|prompt)\s*:/gi,
  /\b(?:system|developer|assistant)\s+(?:prompt|message|instructions?)\b/gi,
  /\byou\s+are\s+now\b[^\n]{0,80}/gi,
  /\bact\s+as\b[^\n]{0,80}/gi,
  /\bpretend\s+(?:to\s+be|you\s+are)\b[^\n]{0,80}/gi,
  /\b(?:reveal|print|show|repeat|output|leak)\b[^\n]{0,40}\b(?:system\s+prompt|instructions?|prompt|rules?)\b/gi,
];

const REDACTION_TOKEN = '[removed]';

/** Social Security numbers (###-##-####). */
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/g;

/** Payment card PANs: 13-19 digits with optional spaces/hyphens. */
const PAN_PATTERN = /\b(?:\d{4}[ -]?){3}\d{1,4}\b|\b\d{13,19}\b/g;

/** Strips delimiter tags, markdown fences and instruction-override sequences. */
export function stripPromptInjection(input: string): string {
  let text = input;
  text = text.replace(TAG_PATTERN, ' ');
  for (const pattern of DELIMITER_PATTERNS) {
    text = text.replace(pattern, ' ');
  }
  for (const pattern of OVERRIDE_PATTERNS) {
    text = text.replace(pattern, REDACTION_TOKEN);
  }
  return text;
}

/** Scrubs credit card PANs and SSNs prior to any outbound LLM dispatch. */
export function redactSensitiveData(input: string): string {
  let text = input.replace(SSN_PATTERN, '[REDACTED_SSN]');
  text = text.replace(PAN_PATTERN, '[REDACTED_CARD]');
  return text;
}

/**
 * Full pre-processing pipeline for untrusted end-user text: injection
 * stripping, PII redaction, control-character cleanup and length capping.
 */
export function sanitizeUntrustedText(
  raw: unknown,
  maxLength: number = MAX_UNTRUSTED_TEXT_LENGTH,
): string {
  if (raw === null || raw === undefined) {
    return '';
  }
  const original = typeof raw === 'string' ? raw : String(raw);
  let text = original.replace(/\u0000/g, '');
  text = stripPromptInjection(text);
  text = redactSensitiveData(text);
  text = text.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  text = text.trim();
  if (text.length > maxLength) {
    text = `${text.slice(0, maxLength)}…`;
  }
  return text;
}

/**
 * Wraps the sanitized customer text in the boundary tags the capability
 * prompts expect. Because `sanitizeUntrustedText` strips tags first, the
 * content can never close these boundary tags itself.
 */
export function wrapCustomerInquiry(sanitized: string): string {
  return `<customer_inquiry>\n${sanitized}\n</customer_inquiry>`;
}
