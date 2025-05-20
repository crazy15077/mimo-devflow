import { describe, it, expect, vi } from 'vitest';
import { MiMoClient, MiMoError } from '../lib/mimo-client';

describe('MiMoClient', () => {
  it('should initialize with valid config', () => {
    const client = new MiMoClient({ apiKey: 'test-key' });
    expect(client.usage.total).toBe(0);
  });

  it('should throw on empty API key', () => {
    expect(() => new MiMoClient({ apiKey: '' })).toThrow();
  });

  it('should track token usage after chat', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        choices: [{ message: { content: 'LGTM' } }],
        usage: { prompt_tokens: 100, completion_tokens: 50, total_tokens: 150 },
      }),
    });

    const client = new MiMoClient({ apiKey: 'test-key' });
    const result = await client.chat([{ role: 'user', content: 'review this' }]);

    expect(result).toBe('LGTM');
    expect(client.usage.total).toBe(150);
    expect(client.usage.input).toBe(100);
    expect(client.usage.output).toBe(50);
  });

  it('should throw MiMoError on API failure', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      text: () => Promise.resolve('rate limited'),
    });

    const client = new MiMoClient({ apiKey: 'test-key' });
    await expect(client.chat([{ role: 'user', content: 'test' }]))
      .rejects.toThrow(MiMoError);
  });
});
