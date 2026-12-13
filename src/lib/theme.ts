export type Theme = 'light' | 'dark';

const THEME_KEY = 'theme';
const THEME_COLOR_LIGHT = '#faf1dc';
const THEME_COLOR_DARK = '#1a1426';

export function readStoredTheme(): Theme {
  try {
    const value = localStorage.getItem(THEME_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // localStorage unavailable
  }
  return 'dark';
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // localStorage unavailable
  }
}

/** Dark is the default; only an explicit 'light' opts out. Mirrors the inline script in index.html. */
export function resolveTheme(theme: Theme): Theme {
  return theme === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme: Theme): void {
  const resolved = resolveTheme(theme);
  if (resolved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = resolved === 'dark' ? THEME_COLOR_DARK : THEME_COLOR_LIGHT;
  }
}
