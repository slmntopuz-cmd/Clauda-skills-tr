# S-leyman- · Blackbox AI Code Studio

An AI coding assistant (Express + Vite + React) that uses Google Gemini on the server.

## Setup

```bash
npm install
cp .env.example .env   # then put your key in GEMINI_API_KEY
npm run dev            # http://localhost:3000
```

`.env` is git-ignored. Never commit a real API key.

## Modes: what is real and what is not

| Feature | With `GEMINI_API_KEY` | Without a key / if the API call fails |
|---|---|---|
| AI Assistant (`/api/ai/code`) | Real answer from Gemini | **Offline mode**: a plain notice that no AI analysis was done. No canned "analysis", fixes or tests. |
| Playground "Run Code" (`/api/execute/code`) | **Simulation only** | **Simulation only** |

**The Playground does not execute code.** There is no sandbox connected. It only previews the literal
string arguments of `console.log()` / `print()` and labels the result `SIMULATED – NOT EXECUTED`.
It does not report execution time, memory or row counts as if they were measured.

To run code for real, connect an isolated sandbox (for example a container or a hosted
code-execution API) behind `/api/execute/code`. Never use `eval` or run untrusted code on the server itself.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build into `dist/`
- `npm start`: run the production build
- `npm run lint`: type-check
