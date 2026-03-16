// Simple markdown → HTML renderer with syntax highlighting via highlight.js
import hljs from "highlight.js/lib/core";
import javascript from "highlight.js/lib/languages/javascript";
import c from "highlight.js/lib/languages/c";

hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("c", c);

// Map markdown language tags to highlight.js language names
const LANG_MAP = { js: "javascript", c99: "c" };

export function renderMarkdown(md) {
  let html = md;

  // Code blocks (``` ... ```) — extract into placeholders to protect from later transforms
  const codeBlocks = [];
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    const trimmed = code.trimEnd();
    const hljsLang = LANG_MAP[lang] || lang;
    let highlighted;
    if (hljsLang && hljs.getLanguage(hljsLang)) {
      highlighted = hljs.highlight(trimmed, { language: hljsLang }).value;
    } else {
      highlighted = escapeHtml(trimmed);
    }
    const placeholder = `<!--CODE_BLOCK_${codeBlocks.length}-->`;
    codeBlocks.push(`<pre><code class="hljs language-${lang || "text"}">${highlighted}</code></pre>`);
    return placeholder;
  });

  // Inline code
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");

  // Headings
  html = html.replace(/^#### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");

  // Bold and italic
  html = html.replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");

  // Blockquotes
  html = html.replace(/^> (.+)$/gm, "<blockquote>$1</blockquote>");

  // Tables (simple)
  html = html.replace(/^\|(.+)\|$/gm, (match) => {
    const cells = match.split("|").filter(Boolean).map((c) => c.trim());
    if (cells.every((c) => /^[-:]+$/.test(c))) return ""; // separator row
    const tag = "td";
    return "<tr>" + cells.map((c) => `<${tag}>${c}</${tag}>`).join("") + "</tr>";
  });
  html = html.replace(/(<tr>[\s\S]*?<\/tr>\n?)+/g, (block) => `<table>${block}</table>`);

  // Unordered lists
  html = html.replace(/(^- .+\n?)+/gm, (block) => {
    const items = block.trim().split("\n").map((line) => `<li>${line.replace(/^- /, "")}</li>`).join("\n");
    return `<ul>${items}</ul>`;
  });

  // Ordered lists
  html = html.replace(/(^\d+\. .+\n?)+/gm, (block) => {
    const items = block.trim().split("\n").map((line) => `<li>${line.replace(/^\d+\. /, "")}</li>`).join("\n");
    return `<ol>${items}</ol>`;
  });

  // Paragraphs (lines not already wrapped in HTML tags)
  html = html.replace(/^(?!<[a-z]|$)(.+)$/gm, "<p>$1</p>");

  // Clean up empty paragraphs
  html = html.replace(/<p>\s*<\/p>/g, "");

  // Restore code blocks
  codeBlocks.forEach((block, i) => {
    html = html.replace(`<!--CODE_BLOCK_${i}-->`, block);
  });

  return html;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
