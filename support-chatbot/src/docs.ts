import fs from "node:fs";
import path from "node:path";

export interface Article {
  id: string; // file name without extension, e.g. "sifre-sifirlama"
  title: string;
  body: string;
}

/** Loads every .md file in `dir`. A leading `title:` front-matter line sets the title. */
export function loadArticles(dir: string): Article[] {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .sort() // deterministic order keeps the cached prompt prefix stable
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
      const front = match?.[1] ?? "";
      const title = front.match(/^title:\s*(.+)$/m)?.[1].trim() ?? file;
      return { id: path.basename(file, ".md"), title, body: raw.slice(match?.[0].length ?? 0).trim() };
    });
}
