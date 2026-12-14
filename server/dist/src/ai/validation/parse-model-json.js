"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseModelJson = parseModelJson;
const ai_provider_error_1 = require("../provider/ai-provider.error");
function parseModelJson(content) {
    if (typeof content !== 'string' || content.trim() === '') {
        throw new ai_provider_error_1.AiOutputError('AI provider returned empty output');
    }
    let text = content.trim();
    const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    if (fence) {
        text = fence[1].trim();
    }
    try {
        return JSON.parse(text);
    }
    catch {
        throw new ai_provider_error_1.AiOutputError('AI provider output is not valid JSON');
    }
}
//# sourceMappingURL=parse-model-json.js.map