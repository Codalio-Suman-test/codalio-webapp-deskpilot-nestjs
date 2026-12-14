import { Injectable } from '@nestjs/common';
import { promises as fs } from 'node:fs';
import * as path from 'node:path';

/**
 * Reads the per-capability prompt and JSON Schema files from `ai/<slug>/`
 * under the process working directory.
 *
 * Files are read from disk on EVERY call and never memoized: the project
 * settings tab rewrites `prompt.md` in the running preview and the next
 * request must pick up the new text without a restart.
 */
@Injectable()
export class PromptFileService {
  private static readonly SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  async loadPrompt(slug: string): Promise<string> {
    const file = this.resolveFile(slug, 'prompt.md');
    const text = await fs.readFile(file, 'utf8');
    if (text.trim() === '') {
      throw new Error(`AI prompt file for '${slug}' is empty`);
    }
    return text;
  }

  async loadSchema(slug: string): Promise<Record<string, unknown>> {
    const file = this.resolveFile(slug, 'schema.json');
    const raw = await fs.readFile(file, 'utf8');
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error(`AI schema file for '${slug}' is not valid JSON`);
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(`AI schema file for '${slug}' must be a JSON object`);
    }
    return parsed as Record<string, unknown>;
  }

  private resolveFile(slug: string, filename: string): string {
    if (!PromptFileService.SLUG_PATTERN.test(slug)) {
      throw new Error(`Invalid AI capability slug: '${slug}'`);
    }
    return path.join(process.cwd(), 'ai', slug, filename);
  }
}
