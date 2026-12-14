import { promises as fs } from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { PromptFileService } from './prompt-file.service';

describe('PromptFileService', () => {
  let originalCwd: string;
  let tmpDir: string;

  beforeEach(async () => {
    originalCwd = process.cwd();
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ai-prompts-'));
    await fs.mkdir(path.join(tmpDir, 'ai', 'demo-capability'), {
      recursive: true,
    });
    process.chdir(tmpDir);
  });

  afterEach(async () => {
    process.chdir(originalCwd);
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it('re-reads prompt.md on every call (never cached)', async () => {
    const service = new PromptFileService();
    const promptPath = path.join(tmpDir, 'ai', 'demo-capability', 'prompt.md');
    await fs.writeFile(promptPath, 'FIRST PROMPT', 'utf8');
    expect(await service.loadPrompt('demo-capability')).toBe('FIRST PROMPT');

    await fs.writeFile(promptPath, 'SECOND PROMPT', 'utf8');
    expect(await service.loadPrompt('demo-capability')).toBe('SECOND PROMPT');
  });

  it('loads schema.json from the capability directory', async () => {
    const service = new PromptFileService();
    await fs.writeFile(
      path.join(tmpDir, 'ai', 'demo-capability', 'schema.json'),
      JSON.stringify({ type: 'object', required: ['x'] }),
      'utf8',
    );
    const schema = await service.loadSchema('demo-capability');
    expect(schema).toEqual({ type: 'object', required: ['x'] });
  });

  it('rejects unsafe slugs', async () => {
    const service = new PromptFileService();
    await expect(service.loadPrompt('../etc')).rejects.toBeDefined();
    await expect(service.loadPrompt('Demo_Capability')).rejects.toBeDefined();
  });

  it('loads the staged capability prompt and schema files', async () => {
    process.chdir(originalCwd);
    const service = new PromptFileService();
    const prompt = await service.loadPrompt('automated-ticket-categorization');
    expect(prompt).toContain('Automated Ticket Classification Specialist');
    const schema = await service.loadSchema('automated-ticket-categorization');
    expect(schema).toMatchObject({
      type: 'object',
      additionalProperties: false,
    });

    const draftingPrompt = await service.loadPrompt(
      'first-response-reply-drafting',
    );
    expect(draftingPrompt).toContain('First-Response Support Assistant');
    const draftingSchema = await service.loadSchema(
      'first-response-reply-drafting',
    );
    expect(draftingSchema).toMatchObject({
      required: ['draft_reply', 'draft_reasoning'],
    });
    process.chdir(tmpDir);
  });
});
