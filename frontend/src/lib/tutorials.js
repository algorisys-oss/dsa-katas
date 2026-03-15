let cachedIndex = null;

export async function fetchTutorialIndex() {
  if (cachedIndex) return cachedIndex;
  const resp = await fetch("/tutorial-index.json");
  cachedIndex = await resp.json();
  return cachedIndex;
}

let tutorialCache = new Map();

export async function fetchTutorial(id) {
  if (tutorialCache.has(id)) return tutorialCache.get(id);

  const index = await fetchTutorialIndex();
  let tutorialMeta = null;
  for (const phase of index.phases) {
    const found = phase.tutorials.find((t) => t.id === id);
    if (found) { tutorialMeta = found; break; }
  }
  if (!tutorialMeta) return null;

  const resp = await fetch(`/${tutorialMeta.path}`);
  const rawMarkdown = await resp.text();

  // Strip YAML frontmatter
  const content = rawMarkdown.replace(/^---[\s\S]*?---\s*/, "");

  const result = { ...tutorialMeta, content };
  tutorialCache.set(id, result);
  return result;
}
