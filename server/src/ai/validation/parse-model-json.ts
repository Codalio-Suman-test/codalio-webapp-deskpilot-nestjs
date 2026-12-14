import { AiOutputError } from '../provider/ai-provider.error';

/**
 * Parses the JSON payload of a structured-output completion.
 *
 * Only a surrounding markdown code fence is tolerated (some OpenAI-compatible
 * gateways wrap JSON in a fence); anything that is not a JSON value is
 * rejected as invalid model output.
 */
export function parseModelJson(content: string): unknown {
  if (typeof content !== 'string' || content.trim() === '') {
    throw new AiOutputError('AI provider returned empty output');
  }
  let text = content.trim();
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) {
    text = fence[1].trim();
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new AiOutputError('AI provider output is not valid JSON');
  }
}
