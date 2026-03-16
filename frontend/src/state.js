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
const storedSidebar = localStorage.getItem("sidebarExpanded");
export const [sidebarExpanded, _setSidebarExpanded] = createSignal(storedSidebar !== null ? storedSidebar === "true" : true);
export function setSidebarExpanded(val) {
  _setSidebarExpanded(val);
  localStorage.setItem("sidebarExpanded", val);
}

// --- Active language tab ---
const storedLang = localStorage.getItem("activeLanguage");
export const [activeLanguage, _setActiveLanguage] = createSignal(storedLang || "javascript");
export function setActiveLanguage(val) {
  _setActiveLanguage(val);
  localStorage.setItem("activeLanguage", val);
}

// --- Code workspace maximized ---
const storedMaximized = localStorage.getItem("codeMaximized");
export const [codeMaximized, _setCodeMaximized] = createSignal(storedMaximized === "true");
export function setCodeMaximized(val) {
  _setCodeMaximized(val);
  localStorage.setItem("codeMaximized", val);
}
