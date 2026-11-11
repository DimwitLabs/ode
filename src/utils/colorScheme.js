const STORAGE_KEY = "ode-color-scheme";
const SCHEMES = ["light", "dark"];

const media = window.matchMedia("(prefers-color-scheme: dark)");
const listeners = new Set();

let siteDefault = null;
let override = readStored();

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return SCHEMES.includes(value) ? value : null;
  } catch {
    return null;
  }
}

function writeStored(value) {
  try {
    if (value) {
      localStorage.setItem(STORAGE_KEY, value);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage can be blocked; the override still applies for this page view.
  }
}

function baseline() {
  return siteDefault ?? (media.matches ? "dark" : "light");
}

export function getColorScheme() {
  return override ?? baseline();
}

function apply() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = override ?? siteDefault ?? "light dark";
  document.body.classList.toggle("dark", getColorScheme() === "dark");
  listeners.forEach((listener) => listener());
}

export function setSiteDefault(mode) {
  siteDefault = SCHEMES.includes(mode) ? mode : null;
  apply();
}

// Two-state toggle: flip what is rendered, and only store the choice when it
// differs from the baseline, so toggling back returns to following the system.
export function toggleColorScheme() {
  const target = getColorScheme() === "dark" ? "light" : "dark";
  override = target === baseline() ? null : target;
  writeStored(override);
  apply();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

media.addEventListener("change", apply);

window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY) return;
  override = readStored();
  apply();
});
