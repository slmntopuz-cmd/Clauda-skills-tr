import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

let genAIClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!genAIClient) {
    try {
      genAIClient = new GoogleGenAI({ apiKey });
    } catch (err) {
      console.warn("Failed to initialize GoogleGenAI client:", err);
      return null;
    }
  }
  return genAIClient;
}

// Offline fallback used when no GEMINI_API_KEY is set or the Gemini call fails.
// It does NOT analyze, debug, test or optimize code. It says so plainly instead of
// returning canned text that looks like a real AI answer.
function buildOfflineResponse(mode: string, reason: "no_api_key" | "api_error"): { text: string } {
  const why =
    reason === "no_api_key"
      ? "No `GEMINI_API_KEY` is configured on the server."
      : "The Gemini API call failed, so no AI answer could be produced.";

  return {
    text: `### Offline mode: no AI analysis was performed

${why}

Your request (mode: **${mode}**) was **not** processed by an AI model, so this reply contains no analysis, fixes, tests or generated code.

To get real answers, add your key to \`.env\` (see \`.env.example\`) and restart the server.`
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      app: "Blackbox AI Code Studio",
      repo: "slmntopuz-cmd/S-leyman-",
      hasGeminiApiKey: Boolean(process.env.GEMINI_API_KEY),
      timestamp: new Date().toISOString()
    });
  });

  app.get("/api/repo/info", (req, res) => {
    res.json({
      name: "S-leyman-",
      owner: "slmntopuz-cmd",
      description: "Imported developer repository and Blackbox.ai AI Code Studio",
      branch: "main",
      environment: "AI Studio Node.js 22 Runtime",
      tools: ["Gemini 3.6 Flash", "Blackbox AI Sandbox", "Code Snippet Search"]
    });
  });

  app.post("/api/ai/code", async (req, res) => {
    const { prompt, mode = "generate", language = "typescript", codeContext } = req.body;

    if (!prompt && !codeContext) {
      return res.status(400).json({ error: "Prompt or code context is required." });
    }

    const ai = getGeminiClient();
    let offlineReason: "no_api_key" | "api_error" = "no_api_key";

    if (ai) {
      try {
        const systemInstruction = `You are Blackbox AI Code Studio, a world-class coding assistant and software engineer.
Provide concise, highly accurate, and production-grade code.
Always format your response with clean Markdown and standard fenced code blocks specifying the language (e.g. \`\`\`${language}).
When explaining, be direct and pragmatic. Avoid generic fluff.`;

        const userContent = `Mode: ${mode}
Language: ${language}
${codeContext ? `Code Context:\n\`\`\`${language}\n${codeContext}\n\`\`\`\n` : ""}
Task / Prompt: ${prompt || `Perform ${mode} on the code context.`}`;

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: userContent,
          config: {
            systemInstruction
          }
        });

        const fullText = response.text || "";

        // Extract code block if present
        let extractedCode: string | undefined;
        const codeBlockMatch = fullText.match(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/);
        if (codeBlockMatch) {
          extractedCode = codeBlockMatch[1].trim();
        }

        return res.json({
          text: fullText,
          code: extractedCode,
          modelUsed: "gemini-3.6-flash",
          isLiveApi: true
        });
      } catch (err: any) {
        console.warn("Gemini API call failed, returning offline notice:", err?.message || err);
        offlineReason = "api_error";
      }
    }

    // No API key, or the call failed: be explicit that nothing was analyzed.
    const offline = buildOfflineResponse(mode, offlineReason);
    return res.json({
      text: offline.text,
      modelUsed: "offline",
      isLiveApi: false,
      offlineReason
    });
  });

  app.post("/api/execute/code", (req, res) => {
    const { code, language } = req.body;
    const startTime = Date.now();

    if (!code || typeof code !== "string") {
      return res.status(400).json({
        output: "Error: No executable code provided.",
        status: "error",
        executionTimeMs: 0
      });
    }

    // SIMULATION ONLY: the code is never executed.
    // We only extract literal string arguments of console.log()/print() so the user
    // can preview them. No timings, memory figures or row counts are invented.
    const header =
      "[SIMULATION] This code was NOT executed. No real sandbox is connected.\n" +
      "Only literal console.log()/print() strings are shown below as a preview.\n";

    const unquote = (raw: string): string | null => {
      const t = raw.trim().replace(/^f(?=["'])/, "");
      const m = t.match(/^(["'`])([\s\S]*)\1$/);
      return m ? m[2] : null;
    };

    let preview: string[] = [];
    if (language === "javascript" || language === "typescript") {
      preview = [...code.matchAll(/console\.log\((.*?)\);?/g)].map((m) => {
        const literal = unquote(m[1]);
        return literal ?? `(not evaluated) console.log(${m[1].trim()})`;
      });
    } else if (language === "python") {
      preview = [...code.matchAll(/print\((.*?)\)/g)].map((m) => {
        const literal = unquote(m[1]);
        return literal ?? `(not evaluated) print(${m[1].trim()})`;
      });
    }

    const body =
      preview.length > 0
        ? preview.join("\n")
        : `No literal output to preview for language: ${language}.`;

    return res.json({
      output: `${header}\n${body}`,
      status: "simulated",
      simulated: true,
      executionTimeMs: Date.now() - startTime
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Blackbox AI] Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
