#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const TUTORIALS_DIR = path.join(__dirname, "..", "tutorials");
const OUTPUT_FILE = path.join(__dirname, "..", "frontend", "public", "tutorial-index.json");

// Find all phase directories and markdown files
const phaseDirs = fs.readdirSync(TUTORIALS_DIR)
  .filter((d) => /^phase-\d+$/.test(d))
  .sort();

const phaseMap = new Map(); // phase number -> { phase, phase_title, tutorials[] }

for (const phaseDir of phaseDirs) {
  const dirPath = path.join(TUTORIALS_DIR, phaseDir);
  const files = fs.readdirSync(dirPath)
    .filter((f) => f.endsWith(".md"))
    .sort();

  for (const file of files) {
    const filePath = path.join(dirPath, file);
    const content = fs.readFileSync(filePath, "utf-8");

    // Extract YAML frontmatter between --- delimiters
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) {
      console.warn(`Skipping ${filePath}: no frontmatter found`);
      continue;
    }

    const frontmatter = match[1];

    // Parse individual fields with regex
    const id = frontmatter.match(/^id:\s*(.+)$/m)?.[1]?.trim();
    const phase = parseInt(frontmatter.match(/^phase:\s*(\d+)$/m)?.[1], 10);
    const phaseTitle = frontmatter.match(/^phase_title:\s*(.+)$/m)?.[1]?.trim();
    const sequence = parseInt(frontmatter.match(/^sequence:\s*(\d+)$/m)?.[1], 10);
    const title = frontmatter.match(/^title:\s*(.+)$/m)?.[1]?.trim();

    if (id == null || isNaN(phase) || isNaN(sequence) || !title) {
      console.warn(`Skipping ${filePath}: incomplete frontmatter`);
      continue;
    }

    const relativePath = `tutorials/${phaseDir}/${file}`;

    if (!phaseMap.has(phase)) {
      phaseMap.set(phase, {
        phase,
        phase_title: phaseTitle,
        tutorials: [],
      });
    }

    phaseMap.get(phase).tutorials.push({
      id,
      sequence,
      title,
      path: relativePath,
    });
  }
}

// Sort phases by number, tutorials by sequence
const phases = Array.from(phaseMap.values())
  .sort((a, b) => a.phase - b.phase)
  .map((p) => ({
    ...p,
    tutorials: p.tutorials.sort((a, b) => a.sequence - b.sequence),
  }));

const index = { phases };

fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
fs.writeFileSync(OUTPUT_FILE, JSON.stringify(index, null, 2) + "\n");

console.log(`Generated ${OUTPUT_FILE} with ${phases.length} phases and ${phases.reduce((s, p) => s + p.tutorials.length, 0)} tutorials.`);
