import { createSignal } from "solid-js";

// --- Theme ---
const stored = localStorage.getItem("theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const initial = stored || (prefersDark ? "dark" : "light");

export const [theme, setTheme] = createSignal(initial);

export function toggleTheme() {
  const next = theme() === "dark" ? "light" : "dark";
  setTheme(next);
  localStorage.setItem("theme", next);
}

export function initTheme() {
  if (theme() === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

// --- Current tutorial ID from hash ---
function getTutorialIdFromHash() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/tutorial\/(.+)$/);
  return match ? match[1] : null;
}

export const [currentTutorialId, setCurrentTutorialId] = createSignal(getTutorialIdFromHash());

window.addEventListener("hashchange", () => {
  const id = getTutorialIdFromHash();
  if (id !== currentTutorialId()) {
    setCurrentTutorialId(id);
  }
});

// --- Sidebar ---
export const [sidebarExpanded, setSidebarExpanded] = createSignal(true);

// --- Active language tab ---
export const [activeLanguage, setActiveLanguage] = createSignal("javascript");

// --- Code workspace maximized ---
export const [codeMaximized, setCodeMaximized] = createSignal(false);
