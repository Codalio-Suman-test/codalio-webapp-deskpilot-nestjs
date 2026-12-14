import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface AiProviderPublicConfig {
  configured: boolean;
  mode: 'live' | 'unconfigured';
  model: string | null;
  base_url_configured: boolean;
  api_key_configured: boolean;
}

/**
 * Single place that reads the AI endpoint configuration from the environment.
 *
 * Only `APP_AI_BASE_URL`, `APP_AI_API_KEY` and `APP_AI_MODEL` are consulted.
 * Values are read through ConfigService on every call (never cached, never
 * defaulted to a vendor URL/key/model) so preview and deployment differ only
 * in environment values.
 */
@Injectable()
export class AiConfigService {
  constructor(private readonly configService: ConfigService) {}

  baseUrl(): string {
    return this.read('APP_AI_BASE_URL');
  }

  apiKey(): string {
    return this.read('APP_AI_API_KEY');
  }

  model(): string {
    return this.read('APP_AI_MODEL');
  }

  isConfigured(): boolean {
    return Boolean(this.baseUrl() && this.apiKey() && this.model());
  }

  /**
   * Diagnostics safe to expose over HTTP: booleans and the model alias. The
   * API key is never returned and the base URL is only reported as a boolean.
   */
  publicSummary(): AiProviderPublicConfig {
    const baseUrl = this.baseUrl();
    const apiKey = this.apiKey();
    const model = this.model();
    const configured = Boolean(baseUrl && apiKey && model);
    return {
      configured,
      mode: configured ? 'live' : 'unconfigured',
      model: configured ? model : null,
      base_url_configured: Boolean(baseUrl),
      api_key_configured: Boolean(apiKey),
    };
  }

  private read(key: string): string {
    const value = this.configService.get<string>(key);
    return typeof value === 'string' ? value.trim() : '';
  }
}
