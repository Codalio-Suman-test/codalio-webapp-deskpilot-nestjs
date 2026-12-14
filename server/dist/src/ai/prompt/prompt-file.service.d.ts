export declare class PromptFileService {
    private static readonly SLUG_PATTERN;
    loadPrompt(slug: string): Promise<string>;
    loadSchema(slug: string): Promise<Record<string, unknown>>;
    private resolveFile;
}
