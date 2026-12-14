import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import {
  FirstResponseReplyDraftingService,
  REPLY_DRAFTING_CAPABILITY_SLUG,
  type ReplyDraftInput,
} from './first-response-reply-drafting.service';
import { PromptFileService } from '../prompt/prompt-file.service';
import { StructuredOutputValidator } from '../validation/structured-output.validator';
import { AiInputError, AiOutputError } from '../provider/ai-provider.error';
import type {
  AiChatRequest,
  AiChatResult,
  AiProvider,
} from '../provider/ai-provider.types';

class FakeProvider implements AiProvider {
  calls: AiChatRequest[] = [];
  responses: Array<AiChatResult | Error> = [];

  async chat(request: AiChatRequest): Promise<AiChatResult> {
    this.calls.push(request);
    const next = this.responses.shift();
    if (next instanceof Error) throw next;
    if (!next) throw new Error('FakeProvider has no response queued');
    return next;
  }
}

const baseInput: ReplyDraftInput = {
  ticket: {
    id: 7,
    subject: 'Disputed charge on invoice INV-2024-0889',
    description:
      'We were billed for 25 agent seats instead of 15. SSN 123-45-6789 on file.',
    priority: 'high',
  },
  customer: { name: 'Alex Rivera' },
  suggestedCategory: { name: 'Billing & Invoicing' },
};

function buildService(provider: FakeProvider) {
  return new FirstResponseReplyDraftingService(
    provider,
    new PromptFileService(),
    new StructuredOutputValidator(),
  );
}

const validOutput = {
  draft_reply:
    'Hi Alex,\n\nThanks for flagging the invoice discrepancy. We are reviewing it.',
  draft_reasoning: 'Acknowledges the billing issue and sets next steps.',
};

describe('FirstResponseReplyDraftingService', () => {
  it('rejects empty input before calling the provider', async () => {
    const provider = new FakeProvider();
    const service = buildService(provider);

    await expect(
      service.run({
        ...baseInput,
        ticket: { ...baseInput.ticket, subject: '' },
      }),
    ).rejects.toBeInstanceOf(AiInputError);
    await expect(
      service.run({
        ...baseInput,
        ticket: { ...baseInput.ticket, description: '   ' },
      }),
    ).rejects.toBeInstanceOf(AiInputError);
    await expect(
      service.run({ ...baseInput, customer: { name: '' } }),
    ).rejects.toBeInstanceOf(AiInputError);
    expect(provider.calls).toHaveLength(0);
  });

  it('uses the staged prompt and bounded drafting settings', async () => {
    const provider = new FakeProvider();
    provider.responses.push({ content: JSON.stringify(validOutput) });
    const service = buildService(provider);

    const result = await service.run(baseInput);

    expect(provider.calls).toHaveLength(1);
    const call = provider.calls[0];
    expect(call.temperature).toBe(0.4);
    expect(call.maxTokens).toBe(600);
    expect(call.responseSchema.name).toBe('ticket_reply_draft');

    const promptFile = await fs.readFile(
      path.join(
        process.cwd(),
        'ai',
        REPLY_DRAFTING_CAPABILITY_SLUG,
        'prompt.md',
      ),
      'utf8',
    );
    expect(call.messages[0].content).toBe(promptFile);

    const userMessage = call.messages[1].content;
    expect(userMessage).toContain('<customer_inquiry>');
    expect(userMessage).not.toContain('123-45-6789');
    expect(userMessage).toContain('[REDACTED_SSN]');
    expect(userMessage).toContain('Billing & Invoicing');

    expect(result).toEqual({
      draftReply: validOutput.draft_reply,
      draftReasoning: validOutput.draft_reasoning,
    });
  });

  it('rejects schema-violating output, empty drafts and malformed JSON', async () => {
    const provider = new FakeProvider();
    provider.responses.push({
      content: JSON.stringify({ draft_reply: validOutput.draft_reply }),
    });
    provider.responses.push({
      content: JSON.stringify({ draft_reply: '   ', draft_reasoning: 'note' }),
    });
    provider.responses.push({ content: '{not-json' });
    const service = buildService(provider);

    await expect(service.run(baseInput)).rejects.toBeInstanceOf(AiOutputError);
    await expect(service.run(baseInput)).rejects.toBeInstanceOf(AiOutputError);
    await expect(service.run(baseInput)).rejects.toBeInstanceOf(AiOutputError);
  });

  it('accepts JSON wrapped in a markdown code fence', async () => {
    const provider = new FakeProvider();
    provider.responses.push({
      content: '```json\n' + JSON.stringify(validOutput) + '\n```',
    });
    const service = buildService(provider);
    const result = await service.run(baseInput);
    expect(result.draftReply).toBe(validOutput.draft_reply);
  });
});
