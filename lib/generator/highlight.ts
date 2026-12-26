import { createHighlighter, type Highlighter } from 'shiki';

type Language = 'typescript' | 'vue' | 'html' | 'css' | 'javascript' | 'json';

let highlighter: Promise<Highlighter> | undefined;

export async function highlightCode(
  code: string,
  language: string,
  isDarkMode: boolean = true
): Promise<string> {
  const theme = isDarkMode ? 'github-dark' : 'github-light';

  const langMap: Record<string, Language> = {
    tsx: 'typescript',
    typescript: 'typescript',
    vue: 'vue',
    html: 'html',
    css: 'css',
    javascript: 'javascript',
    json: 'json',
  };

  const lang = langMap[language.toLowerCase()] || 'typescript';

  try {
    const hl = await (highlighter ??= createHighlighter({
      themes: ['github-dark', 'github-light'],
      langs: ['typescript', 'vue', 'html', 'css', 'javascript', 'json'],
    }));
    const html = hl.codeToHtml(code, {
      lang,
      theme,
      structure: 'classic',
    });
    return html;
  } catch (error) {
    console.error('Syntax highlighting error:', error);
    return escapeHtml(code);
  }
}

export function escapeHtml(text: string): string {
  return `<pre style="margin:0;font-family:monospace;font-size:12px;line-height:24px;white-space:pre-wrap;"><code>${text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')}</code></pre>`;
}
