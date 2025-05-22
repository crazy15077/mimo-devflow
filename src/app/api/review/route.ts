import { NextRequest } from 'next/server';

const MIMO_API_KEY = process.env.MIMO_API_KEY!;
const MIMO_API_BASE = process.env.MIMO_API_BASE || 'https://api.xiaomimimo.com/v1';
const MIMO_MODEL = process.env.MIMO_MODEL || 'MiMo-V2.5-Pro';

const SYSTEM_PROMPTS: Record<string, string> = {
  review: `You are an expert code reviewer powered by MiMo V2.5 Pro. Analyze the code for:
- Logic errors and bugs
- Code style and readability
- Best practices violations
- Potential improvements
Provide specific, actionable feedback with line references. Rate overall quality 1-10.`,
  refactor: `You are a refactoring specialist powered by MiMo V2.5 Pro. Suggest:
- Cleaner abstractions
- Reduced complexity (cyclomatic < 10)
- Better naming conventions
- DRY violations
Show before/after code snippets with explanations.`,
  security: `You are a security auditor powered by MiMo V2.5 Pro. Check for:
- Injection vulnerabilities (SQL, XSS, command, SSRF)
- Authentication/authorization flaws
- Data exposure risks (PII leaks, verbose errors)
- Insecure dependencies (known CVEs)
Rate severity: Critical / High / Medium / Low. Include CWE references.`,
  performance: `You are a performance engineer powered by MiMo V2.5 Pro. Identify:
- O(n²) or worse algorithms
- Memory leaks and unbounded growth
- Unnecessary re-renders (React)
- Database query optimization (N+1, missing indexes)
- Caching opportunities (memoization, HTTP cache headers)
Estimate impact: High / Medium / Low.`,
};

export async function POST(req: NextRequest) {
  const { code, mode = 'review' } = await req.json();

  if (!code?.trim()) {
    return new Response(JSON.stringify({ error: 'No code provided' }), { status: 400 });
  }

  if (code.length > 50000) {
    return new Response(JSON.stringify({ error: 'Code too long (max 50KB)' }), { status: 413 });
  }

  const systemPrompt = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.review;

  try {
    const response = await fetch(`${MIMO_API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MIMO_API_KEY}`,
      },
      body: JSON.stringify({
        model: MIMO_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Please analyze the following code:\n\n\`\`\`\n${code.slice(0, 30000)}\n\`\`\`` },
        ],
        stream: true,
        max_tokens: 4096,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error(`MiMo API error: ${response.status}`, err);
      return new Response(JSON.stringify({ error: `MiMo API error: ${response.status}` }), { status: 502 });
    }

    // Stream SSE back to client
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(text));
          }
        } catch (err) {
          console.error('Stream error:', err);
        } finally {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-MiMo-Model': MIMO_MODEL,
      },
    });
  } catch (err: any) {
    console.error('Review endpoint error:', err.message);
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
}
