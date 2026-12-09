import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { articlePage } from "../server/article-page";

const shell = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const article = {
  id: "83e706f1-056c-4436-a277-585898b32c17",
  target: "es",
  level: "A2",
  title: "La ballena azul",
  paragraphs: [["Cada año nadan más ballenas."], ["Cuesta $1 y $& no cambia."]],
  source: { title: "Fuente", url: "https://example.org/ballenas" },
  image: null,
  created_at: "2026-12-09T11:28:55.934Z",
};

describe("articlePage", () => {
  test("the shell carries a fallback text for clients without JavaScript", () => {
    expect(shell).toContain("Lichtpuntje turns real news");
  });

  test("an article replaces the fallback inside #root", () => {
    const html = articlePage(shell, article, "https://lichtpuntje.amplify.app/article/x", true);
    expect(html).toContain('<div id="root"><article lang="es"><h1>La ballena azul</h1>');
    expect(html).not.toContain("Lichtpuntje turns real news");
    expect(html).toContain("Cuesta $1 y $&amp; no cambia.");
  });

  test("a missing article keeps the fallback and is not indexed", () => {
    const html = articlePage(shell, undefined, "https://lichtpuntje.amplify.app/article/x", true);
    expect(html).toContain("Lichtpuntje turns real news");
    expect(html).toContain('<meta name="robots" content="noindex" />');
  });
});
