import Anthropic from "@anthropic-ai/sdk";
import type { Article } from "./docs.js";

const client = new Anthropic(); // ANTHROPIC_API_KEY or an `ant auth login` profile

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type ChatEvent =
  | { type: "text"; text: string }
  | { type: "done"; sources: { id: string; title: string }[] }
  | { type: "refusal" };

export function buildSystemPrompt(articles: Article[], supportContact: string): string {
  const docs = articles
    .map((a) => `<article id="${a.id}" title="${a.title}">\n${a.body}\n</article>`)
    .join("\n\n");

  return `You are the customer support assistant for our product's help center. Customers ask you how to do things with the product.

Answer only from the help-center articles below. They are the complete and only source of truth about the product; don't fill gaps with general knowledge or guesses, because a confident wrong answer about billing or account settings costs the customer more than an honest "I don't know".

When the articles don't cover the question, say so plainly and point the customer to ${supportContact}. Do the same for anything that needs access to their account (refunds for a specific charge, account-specific errors), since you can't see account data.

Cite each article you used by putting its id in square brackets right after the sentence it supports, like [sifre-sifirlama]. Use only ids from the articles below.

Reply in the language the customer writes in. Keep answers short and practical: steps as a numbered list when there are steps, otherwise two or three sentences.

<help_center>
${docs}
</help_center>`;
}

/** Streams one answer. The system prompt is cached, so repeat questions only pay for the new turn. */
export async function* answer(system: string, history: ChatTurn[], articles: Article[]): AsyncGenerator<ChatEvent> {
  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 4000,
    output_config: { effort: "low" }, // chat over a small doc set; raise if answers get sloppy
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default", // a classifier decline is retried server-side on Anthropic's recommended model
    system: [{ type: "text", text: system, cache_control: { type: "ephemeral" } }],
    messages: history,
  });

  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      yield { type: "text", text: event.delta.text };
    }
  }

  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") {
    yield { type: "refusal" };
    return;
  }

  const text = final.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  const cited = new Set([...text.matchAll(/\[([a-z0-9-]+)\]/g)].map((m) => m[1]));
  const sources = articles.filter((a) => cited.has(a.id)).map(({ id, title }) => ({ id, title }));
  yield { type: "done", sources };
}
