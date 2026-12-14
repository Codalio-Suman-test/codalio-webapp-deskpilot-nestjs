import { ConfigService } from '@nestjs/config';
import { AiConfigService } from '../ai-config.service';
import { AiProviderError } from './ai-provider.error';
import { OpenAiCompatibleProvider } from './openai-compatible.provider';
import type { AiChatRequest } from './ai-provider.types';

const request: AiChatRequest = {
  messages: [
    { role: 'system', content: 'SYSTEM PROMPT' },
    { role: 'user', content: 'USER PROMPT' },
  ],
  temperature: 0.1,
  maxTokens: 200,
  responseSchema: { name: 'ticket_categorization', schema: { type: 'object' } },
};

function buildProvider(env: Record<string, string | undefined>) {
  const configService = new ConfigService(env as Record<string, any>);
  const aiConfig = new AiConfigService(configService);
  return new OpenAiCompatibleProvider(aiConfig);
}

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as unknown as Response;
}

const AI_ENV_KEYS = ['APP_AI_BASE_URL', 'APP_AI_API_KEY', 'APP_AI_MODEL'];

describe('OpenAiCompatibleProvider', () => {
  const originalFetch = global.fetch;
  const savedEnv: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of AI_ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    global.fetch = originalFetch;
    for (const key of AI_ENV_KEYS) {
      if (savedEnv[key] === undefined) delete process.env[key];
      else process.env[key] = savedEnv[key];
    }
    jest.restoreAllMocks();
  });

  it('posts to {APP_AI_BASE_URL}/chat/completions with the env model and bearer key', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        choices: [{ message: { content: '{"ok":true}' } }],
        usage: { prompt_tokens: 10, completion_tokens: 5, total_tokens: 15 },
      }),
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const provider = buildProvider({
      APP_AI_BASE_URL: 'https://ai.example.test/v1/',
      APP_AI_API_KEY: 'test-key-value',
      APP_AI_MODEL: 'codalio-fast',
    });

    const result = await provider.chat(request);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://ai.example.test/v1/chat/completions');
    expect(init.method).toBe('POST');
    expect(init.headers.Authorization).toBe('Bearer test-key-value');
    expect(init.headers['Content-Type']).toBe('application/json');

    const sent = JSON.parse(init.body);
    expect(sent.model).toBe('codalio-fast');
    expect(sent.messages).toEqual(request.messages);
    expect(sent.temperature).toBe(0.1);
    expect(sent.max_tokens).toBe(200);
    expect(sent.response_format).toEqual({
      type: 'json_schema',
      json_schema: {
        name: 'ticket_categorization',
        strict: true,
        schema: { type: 'object' },
      },
    });
    expect(sent.tools).toBeUndefined();

    expect(result.content).toBe('{"ok":true}');
    expect(result.usage).toEqual({
      promptTokens: 10,
      completionTokens: 5,
      totalTokens: 15,
    });
  });

  it('reads configuration per call (no caching, no defaults)', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { choices: [{ message: { content: '{}' } }] }),
      );
    global.fetch = fetchMock as unknown as typeof fetch;

    const env: Record<string, string> = {
      APP_AI_BASE_URL: 'https://first.example.test/v1',
      APP_AI_API_KEY: 'key-one',
      APP_AI_MODEL: 'model-one',
    };
    const provider = buildProvider(env);
    await provider.chat(request);

    env.APP_AI_BASE_URL = 'https://second.example.test/v2';
    env.APP_AI_MODEL = 'model-two';
    delete env.APP_AI_API_KEY;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'ai_not_configured',
      httpStatus: 503,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('surfaces HTTP 402 insufficient_credits as its own error with the provider message and never retries', async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      jsonResponse(402, {
        error: {
          code: 'insufficient_credits',
          message: 'Your Codalio credits are exhausted. Top up to continue.',
        },
      }),
    );
    global.fetch = fetchMock as unknown as typeof fetch;

    const provider = buildProvider({
      APP_AI_BASE_URL: 'https://ai.example.test/v1',
      APP_AI_API_KEY: 'key',
      APP_AI_MODEL: 'model',
    });

    let caught: unknown;
    try {
      await provider.chat(request);
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(AiProviderError);
    expect((caught as AiProviderError).code).toBe('insufficient_credits');
    expect((caught as AiProviderError).httpStatus).toBe(402);
    expect((caught as AiProviderError).message).toBe(
      'Your Codalio credits are exhausted. Top up to continue.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('normalizes auth, rate limit, server and timeout failures', async () => {
    const provider = buildProvider({
      APP_AI_BASE_URL: 'https://ai.example.test/v1',
      APP_AI_API_KEY: 'key',
      APP_AI_MODEL: 'model',
    });

    global.fetch = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(401, { error: { message: 'nope' } }),
      ) as unknown as typeof fetch;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'auth_failed',
      httpStatus: 503,
    });

    global.fetch = jest
      .fn()
      .mockResolvedValue(jsonResponse(429, {})) as unknown as typeof fetch;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'rate_limited',
      httpStatus: 503,
    });

    global.fetch = jest
      .fn()
      .mockResolvedValue(jsonResponse(503, {})) as unknown as typeof fetch;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'unavailable',
      httpStatus: 503,
    });

    const timeoutError = new Error('The operation was aborted due to timeout');
    timeoutError.name = 'TimeoutError';
    global.fetch = jest
      .fn()
      .mockRejectedValue(timeoutError) as unknown as typeof fetch;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'timeout',
      httpStatus: 503,
    });

    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error('ECONNREFUSED')) as unknown as typeof fetch;
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'unavailable',
    });
  });

  it('rejects an empty/malformed completion envelope', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { choices: [] }),
      ) as unknown as typeof fetch;
    const provider = buildProvider({
      APP_AI_BASE_URL: 'https://ai.example.test/v1',
      APP_AI_API_KEY: 'key',
      APP_AI_MODEL: 'model',
    });
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'invalid_response',
      httpStatus: 502,
    });
  });

  it('fails closed with ai_not_configured when any env value is missing', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const provider = buildProvider({});
    await expect(provider.chat(request)).rejects.toMatchObject({
      code: 'ai_not_configured',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
