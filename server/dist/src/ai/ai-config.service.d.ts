import { ConfigService } from '@nestjs/config';
export interface AiProviderPublicConfig {
    configured: boolean;
    mode: 'live' | 'unconfigured';
    model: string | null;
    base_url_configured: boolean;
    api_key_configured: boolean;
}
export declare class AiConfigService {
    private readonly configService;
    constructor(configService: ConfigService);
    baseUrl(): string;
    apiKey(): string;
    model(): string;
    isConfigured(): boolean;
    publicSummary(): AiProviderPublicConfig;
    private read;
}
