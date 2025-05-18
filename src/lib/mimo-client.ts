import { z } from 'zod';

const MiMoConfigSchema = z.object({
  apiKey: z.string().min(1),
  baseUrl: z.string().url().default('https://api.xiaomimimo.com/v1'),
  model: z.string().default('MiMo-V2.5-Pro'),
  maxTokens: z.number().default(4096),
  temperature: z.number().min(0).max(2).default(0.3),
});

type MiMoConfig = z.infer<typeof MiMoConfigSchema>;

export class MiMoClient {
  private config: MiMoConfig;
  private tokenCounter = { input: 0, output: 0, total: 0 };

  constructor(config: Partial<MiMoConfig> & { apiKey: string }) {
    this.config = MiMoConfigSchema.parse(config);
  }

  get usage() {
    return { ...this.tokenCounter };
  }

  async chat(messages: Message[], options?: ChatOptions): Promise<string> {
    const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: options?.maxTokens ?? this.config.maxTokens,
        temperature: options?.temperature ?? this.config.temperature,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new MiMoError(`API error: ${response.status}`, await response.text());
    }

    const data = await response.json();
    this.tokenCounter.input += data.usage?.prompt_tokens ?? 0;
    this.tokenCounter.output += data.usage?.completion_tokens ?? 0;
    this.tokenCounter.total += data.usage?.total_tokens ?? 0;

    return data.choices[0]?.message?.content ?? '';
  }

  async *stream(messages: Message[], options?: ChatOptions): AsyncGenerator<string> {
    const response = await fetch(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: options?.maxTokens ?? this.config.maxTokens,
        temperature: options?.temperature ?? this.config.temperature,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new MiMoError(`API error: ${response.status}`, await response.text());
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) yield content;
          } catch {}
        }
      }
    }
  }
}

export class MiMoError extends Error {
  constructor(message: string, public readonly response?: string) {
    super(message);
    this.name = 'MiMoError';
  }
}

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatOptions {
  maxTokens?: number;
  temperature?: number;
}
