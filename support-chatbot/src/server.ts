import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { loadArticles } from "./docs.js";
import { answer, buildSystemPrompt, type ChatTurn } from "./chat.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const articles = loadArticles(path.join(root, "docs"));
const supportContact = process.env.SUPPORT_CONTACT ?? "destek@ornek.com";
const system = buildSystemPrompt(articles, supportContact);

const app = express();
app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(root, "public")));

// Raw markdown of an article, so cited sources can be opened from the chat.
app.get("/api/articles/:id", (req, res) => {
  const a = articles.find((x) => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: "not found" });
  res.json(a);
});

function isValidHistory(v: unknown): v is ChatTurn[] {
  return (
    Array.isArray(v) &&
    v.length > 0 &&
    v.length <= 40 &&
    v.every(
      (m) =>
        m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.length <= 4000,
    ) &&
    v[0].role === "user" &&
    v[v.length - 1].role === "user"
  );
}

// Streams Server-Sent Events: {type:"text"} chunks, then {type:"done"|"refusal"|"error"}.
app.post("/api/chat", async (req, res) => {
  const history = req.body?.messages;
  if (!isValidHistory(history)) return res.status(400).json({ error: "invalid messages" });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    for await (const event of answer(system, history, articles)) send(event);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) send({ type: "error", message: "Yoğunluk var, birazdan tekrar deneyin." });
    else if (err instanceof Anthropic.AuthenticationError) send({ type: "error", message: "Sunucu API kimlik bilgisi geçersiz." });
    else {
      console.error(err);
      send({ type: "error", message: "Bir hata oluştu, lütfen tekrar deneyin." });
    }
  }
  res.end();
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Destek botu: http://localhost:${port} (${articles.length} makale yüklendi)`));
