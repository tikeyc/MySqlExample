import { createHighlighterCore, type HighlighterCore } from 'shiki/core';
import { createOnigurumaEngine } from 'shiki/engine/oniguruma';

type ThemeName = 'light' | 'dark';

let highlighterPromise: Promise<HighlighterCore> | null = null;
const cache = new Map<string, string>();

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import('shiki/themes/github-light.mjs'), import('shiki/themes/github-dark.mjs')],
      langs: [import('shiki/langs/sql.mjs')],
      engine: createOnigurumaEngine(import('shiki/wasm')),
    });
  }
  return highlighterPromise;
}

export async function highlightSql(code: string, theme: ThemeName): Promise<string> {
  const key = `${theme}:${code}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const highlighter = await getHighlighter();
  const html = highlighter.codeToHtml(code, {
    lang: 'sql',
    theme: theme === 'light' ? 'github-light' : 'github-dark',
  });
  cache.set(key, html);
  return html;
}
