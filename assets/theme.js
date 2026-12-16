(function (root) {
  'use strict';

  const PREFS_KEY = 'tombola.prefs.v1';
  const THEMES = ['system', 'light', 'dark', 'christmas', 'christmas-light', 'christmas-red'];
  const THEME_COLORS = {
    light: '#e8ece7',
    dark: '#121617',
    christmas: '#0c1711',
    'christmas-light': '#f1e8d8',
    'christmas-red': '#1b0c0d',
  };
  const DEFAULT_THEME = 'christmas-light';

  function resolveTheme(theme, prefersDark) {
    if (theme === 'system') return prefersDark ? 'dark' : 'light';
    return Object.hasOwn(THEME_COLORS, theme) ? theme : DEFAULT_THEME;
  }

  root.BingoTheme = { PREFS_KEY, THEMES, THEME_COLORS, DEFAULT_THEME, resolveTheme };

  if (typeof document === 'undefined') return;
  // The pages carry data-theme="christmas-light" as their no-JS fallback; keep it in sync with DEFAULT_THEME.
  const html = document.documentElement;
  html.classList.replace('no-js', 'js');
  let prefs = {};
  // Legacy key kept so existing preferences survive the rebrand.
  try { prefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {}; } catch (error) {}
  const theme = resolveTheme(prefs.theme, matchMedia('(prefers-color-scheme: dark)').matches);
  html.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = THEME_COLORS[theme] || THEME_COLORS.light;

  const script = document.currentScript;
  if (script && 'serviceWorker' in root.navigator) {
    root.addEventListener('load', () => {
      root.navigator.serviceWorker
        .register(new URL('../sw.js', script.src), { updateViaCache: 'none' })
        // The site works without the service worker, so a failed registration is non-fatal.
        .catch(error => console.warn('Service worker registration failed:', error));
    });
  }
})(globalThis);
