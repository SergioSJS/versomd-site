// The address of one way of using Verso in its wiki lesson. The lesson and
// every section must exist in the imported wiki, or the build fails: a
// re-import that renamed one would break the links.
import { render } from "astro:content";
import type { Copy } from "../i18n";
import { pagePath, wikiPages } from "./wiki";

export async function scenarioLink(copy: Copy): Promise<(anchor: string) => string> {
  const { scenarios } = copy;
  const lang = copy.lang === "pt-BR" ? "pt" : "en";
  const lesson = (await wikiPages(lang)).find((p) => pagePath(lang, p.data.slug) === scenarios.wiki);
  if (!lesson) throw new Error(`scenarios (${copy.lang}): no wiki page at ${scenarios.wiki}`);
  const sections = new Set((await render(lesson)).headings.map((h) => h.slug));
  for (const a of [...scenarios.items.map((i) => i.anchor), scenarios.obsidianAnchor]) {
    if (!sections.has(a)) throw new Error(`scenarios (${copy.lang}): no section #${a} in ${scenarios.wiki}`);
  }
  return (anchor) => `${scenarios.wiki}#${encodeURIComponent(anchor)}`;
}
