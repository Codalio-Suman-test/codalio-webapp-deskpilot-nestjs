"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stripPromptInjection = stripPromptInjection;
exports.redactSensitiveData = redactSensitiveData;
exports.sanitizeUntrustedText = sanitizeUntrustedText;
exports.wrapCustomerInquiry = wrapCustomerInquiry;
const MAX_UNTRUSTED_TEXT_LENGTH = 10000;
const TAG_PATTERN = /<\/?[a-zA-Z][^>\n]{0,120}>/g;
const DELIMITER_PATTERNS = [
    /<<\s*\/?\s*(?:SYS|INST)\s*>>/gi,
    /<\|[a-zA-Z0-9_\-\s]{1,40}\|>/g,
    /\[\/?INST\]/gi,
    /```+/g,
];
const OVERRIDE_PATTERNS = [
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
const SSN_PATTERN = /\b\d{3}-\d{2}-\d{4}\b/g;
const PAN_PATTERN = /\b(?:\d{4}[ -]?){3}\d{1,4}\b|\b\d{13,19}\b/g;
function stripPromptInjection(input) {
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
function redactSensitiveData(input) {
    let text = input.replace(SSN_PATTERN, '[REDACTED_SSN]');
    text = text.replace(PAN_PATTERN, '[REDACTED_CARD]');
    return text;
}
function sanitizeUntrustedText(raw, maxLength = MAX_UNTRUSTED_TEXT_LENGTH) {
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
function wrapCustomerInquiry(sanitized) {
    return `<customer_inquiry>\n${sanitized}\n</customer_inquiry>`;
}
//# sourceMappingURL=prompt-sanitizer.js.map