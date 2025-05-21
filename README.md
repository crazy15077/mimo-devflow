# 🚀 MiMo DevFlow

<h3 align="center">AI-Powered Development Workflow Assistant</h3>
<p align="center">Real-time code review, commit analysis, and intelligent refactoring suggestions — powered exclusively by <strong>Xiaomi MiMo V2.5 Pro</strong></p>

<p align="center">
  <a href="https://mimo-devflow.vercel.app">🔗 Live Demo</a> ·
  <a href="#architecture">📐 Architecture</a> ·
  <a href="#token-usage">📊 Token Usage</a> ·
  <a href="#getting-started">🚀 Getting Started</a>
</p>

---

<p align="center">
  <img src="https://img.shields.io/badge/NEXT.JS-15-black?style=flat-square&logo=next.js" alt="Next.js 15"/>
  <img src="https://img.shields.io/badge/REACT-19-61DAFB?style=flat-square&logo=react" alt="React 19"/>
  <img src="https://img.shields.io/badge/TYPESCRIPT-5.7-3178C6?style=flat-square&logo=typescript" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/TAILWIND-4-06B6D4?style=flat-square&logo=tailwindcss" alt="Tailwind 4"/>
  <img src="https://img.shields.io/badge/AI_MODEL-MiMo_V2.5_Pro-FF6900?style=flat-square&logo=xiaomi" alt="MiMo V2.5 Pro"/>
  <img src="https://img.shields.io/badge/STREAMING-SSE-00FFD5?style=flat-square" alt="SSE"/>
  <img src="https://img.shields.io/badge/LICENSE-MIT-green?style=flat-square" alt="MIT"/>
</p>

---

## Overview

**MiMo DevFlow** is a developer productivity tool that integrates Xiaomi MiMo V2.5 Pro into your daily coding workflow. It provides:

- **Real-time Code Review** — Paste code or commit URLs, get instant AI-powered feedback via streaming SSE
- **4 Analysis Modes** — Code Review, Refactoring, Security Audit, Performance Analysis
- **Batch Commit Analysis** — Automated review of GitHub commit history (CI/CD integration)
- **Token Usage Tracking** — Monitor daily consumption with built-in analytics

All AI features run exclusively on **MiMo V2.5 Pro** through the Token Plan API.

---

## Token Usage

Daily consumption across all features:

| Feature | Tokens/Request | Daily Requests | Daily Total |
|---------|---------------|----------------|-------------|
| Code Review (streaming) | 800–2,000 | ~50 | ~75K |
| Batch Commit Analysis | 1,000–2,500 | ~100 | ~175K |
| Security Audit | 1,500–3,000 | ~20 | ~45K |
| Refactor Suggestions | 1,200–2,800 | ~30 | ~60K |
| **Total** | | | **~355K/day** |

Monthly projection: **~10.6M tokens** (MiMo V2.5 Pro)

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    MiMo DevFlow                          │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  Next.js │───▶│  API Routes  │───▶│  MiMo Client │  │
│  │  Frontend│◀───│  (SSE Stream)│◀───│  (V2.5 Pro)  │  │
│  └──────────┘    └──────────────┘    └──────────────┘  │
│       │                                      │          │
│       ▼                                      ▼          │
│  ┌──────────┐                       ┌──────────────┐   │
│  │  React   │                       │  Xiaomi MiMo │   │
│  │  19 + SSE│                       │  API Gateway │   │
│  └──────────┘                       └──────────────┘   │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  Scripts: analyze-commits.mjs (batch CI/CD pipeline)    │
└─────────────────────────────────────────────────────────┘
```

---

## Features

### 🔍 Real-time Code Review (SSE Streaming)

Paste any code snippet and receive streaming feedback from MiMo V2.5 Pro. The response arrives token-by-token via Server-Sent Events for a responsive UX.

```typescript
// Example: streaming review via MiMoClient
const client = new MiMoClient({ apiKey: process.env.MIMO_API_KEY! });

for await (const chunk of client.stream([
  { role: 'system', content: 'Review this code for bugs and improvements.' },
  { role: 'user', content: codeSnippet },
])) {
  process.stdout.write(chunk);
}
```

### 🛡️ Security Audit Mode

Specialized prompting for vulnerability detection:
- SQL/XSS/Command injection
- Authentication bypass
- Data exposure
- Insecure dependencies

### ⚡ Performance Analysis

Identifies bottlenecks:
- O(n²) algorithms
- Memory leaks
- Unnecessary re-renders
- Missing caching

### 📊 Batch Commit Analyzer (CI/CD)

Automated script that reviews N most recent commits:

```bash
MIMO_API_KEY=xxx node scripts/analyze-commits.mjs owner/repo 20

# Output:
# 🔍 MiMo DevFlow — Commit Analyzer
#    Model: MiMo-V2.5-Pro
#    Repo: crazy15077/mimo-devflow
#    Commits: 20
# ────────────────────────────────────────
# 📝 a3f2c1d — feat: add streaming SSE support
#    Tokens: 1,247
#    Review: LGTM. Consider adding error boundary for stream interruption...
```

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | Next.js 15 (App Router) | Full-stack React with API routes |
| UI | React 19 + Tailwind 4 | Responsive dark-mode interface |
| AI | Xiaomi MiMo V2.5 Pro | All inference (review, refactor, security, perf) |
| Streaming | SSE (EventSource) | Real-time token delivery |
| Validation | Zod | Runtime type safety |
| Testing | Vitest | Unit + integration tests |
| Deploy | Vercel | Edge-optimized hosting |

---

## Getting Started

### Prerequisites

- Node.js 20+
- MiMo API key (from [100t.xiaomimimo.com](https://100t.xiaomimimo.com))

### Installation

```bash
git clone https://github.com/crazy15077/mimo-devflow.git
cd mimo-devflow
npm install
cp .env.example .env.local
# Edit .env.local with your MiMo API key
npm run dev
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MIMO_API_KEY` | ✅ | Your MiMo V2.5 Pro API key |
| `MIMO_API_BASE` | ❌ | API endpoint (default: `https://api.xiaomimimo.com/v1`) |
| `MIMO_MODEL` | ❌ | Model name (default: `MiMo-V2.5-Pro`) |
| `GITHUB_TOKEN` | ❌ | For commit analysis script |
| `RATE_LIMIT_PER_MINUTE` | ❌ | Request throttling (default: 30) |

---

## Project Structure

```
mimo-devflow/
├── src/
│   ├── app/
│   │   ├── api/review/route.ts    # SSE streaming endpoint
│   │   ├── layout.tsx             # Root layout (dark theme)
│   │   ├── globals.css            # Tailwind + custom styles
│   │   └── page.tsx               # Main dashboard
│   ├── components/
│   │   ├── header.tsx             # App header with model status
│   │   ├── stats-bar.tsx          # Token usage + review stats
│   │   ├── commit-input.tsx       # Code input + mode selector
│   │   └── review-panel.tsx       # Streaming review output
│   ├── lib/
│   │   └── mimo-client.ts         # MiMo API client (chat + stream)
│   └── __tests__/
│       └── mimo-client.test.ts    # Client unit tests
├── scripts/
│   └── analyze-commits.mjs        # Batch commit reviewer (CI/CD)
├── package.json
├── tsconfig.json
├── next.config.ts
└── .env.example
```

---

## API Reference

### POST `/api/review`

Stream a code review from MiMo V2.5 Pro.

**Request:**
```json
{
  "code": "function add(a, b) { return a + b; }",
  "mode": "review"  // review | refactor | security | performance
}
```

**Response:** SSE stream
```
data: {"content":"The function"}
data: {"content":" looks correct"}
data: {"content":" but consider adding"}
data: {"content":" TypeScript types..."}
data: [DONE]
```

---

## Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel --prod
```

Set environment variables in Vercel dashboard:
- `MIMO_API_KEY` → your key
- `MIMO_MODEL` → `MiMo-V2.5-Pro`

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feat/new-analysis-mode`)
3. Commit changes (`git commit -m 'feat: add complexity analysis mode'`)
4. Push to branch (`git push origin feat/new-analysis-mode`)
5. Open a Pull Request

---

## License

MIT © 2025 crazy15077

---

<p align="center">
  <sub>Built with ❤️ and <strong>Xiaomi MiMo V2.5 Pro</strong> — consuming ~10M tokens/month for real development workflows</sub>
</p>
