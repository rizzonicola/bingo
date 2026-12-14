(function (root) {
  'use strict';

  const TOTAL = 90;
  const PACE_MIN_MS = 300;
  const PACE_MAX_MS = 2000;
  const PACE_STEP_MS = 100;
  const DEFAULT_PACE_MS = 500;
  const DRAW_PACES = Array.from(
    { length: (PACE_MAX_MS - PACE_MIN_MS) / PACE_STEP_MS + 1 },
    (_, index) => PACE_MIN_MS + index * PACE_STEP_MS
  );
  const PACE_TICKS = [PACE_MIN_MS, DEFAULT_PACE_MS, 1000, 1500, PACE_MAX_MS];
  const PREFS_KEY = 'tombola.prefs.v1';
  const LANGUAGES = ['it', 'en', 'fr'];
  const THEMES = ['system', 'light', 'dark', 'christmas', 'christmas-light', 'christmas-red'];
  const THEME_COLORS = {
    light: '#e8ece7',
    dark: '#121617',
    christmas: '#0c1711',
    'christmas-light': '#f1e8d8',
    'christmas-red': '#1b0c0d',
  };
  const LANGUAGE_NAMES = { it: 'Italiano', en: 'English', fr: 'Français' };

  function randomIndex(max) {
    if (root.crypto && typeof root.crypto.getRandomValues === 'function') {
      const buffer = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / max) * max;
      do {
        root.crypto.getRandomValues(buffer);
      } while (buffer[0] >= limit);
      return buffer[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function readStored(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStored(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function removeStored(key) {
    localStorage.removeItem(key);
  }

  function storageAvailable() {
    try {
      const key = 'bingo.test.v1';
      localStorage.setItem(key, '1');
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      return false;
    }
  }

  function loadPrefs() {
    const stored = readStored(PREFS_KEY, {}) || {};
    return {
      lang: ['system', ...LANGUAGES].includes(stored.lang) ? stored.lang : 'it',
      theme: THEMES.includes(stored.theme) ? stored.theme : 'system',
      names: stored.names === true,
      pace: DRAW_PACES.includes(stored.pace) ? stored.pace : DEFAULT_PACE_MS,
    };
  }

  function detectSystemLanguage() {
    const languages = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language];
    for (const language of languages) {
      const base = String(language || '').toLowerCase().split('-')[0];
      if (LANGUAGES.includes(base)) return base;
    }
    return 'en';
  }

  function applyTheme(prefs, darkMedia) {
    const effective = prefs.theme === 'system'
      ? (darkMedia.matches ? 'dark' : 'light')
      : prefs.theme;
    document.documentElement.dataset.theme = effective;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = THEME_COLORS[effective] || THEME_COLORS.light;
  }

  function applyLanguage({ prefs, systemLang, copy, detectedLanguage }) {
    const lang = prefs.lang === 'system' ? systemLang : prefs.lang;
    const dict = copy[lang];
    // The page is Italian; only the translated interface changes language.
    document.documentElement.lang = 'it';
    document.querySelectorAll('.app, dialog, .skip-link, #live-region, .noscript').forEach(element => {
      element.lang = lang;
    });

    document.querySelectorAll('[data-i18n]').forEach(element => {
      const value = dict[element.dataset.i18n];
      if (typeof value === 'string') element.textContent = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(element => {
      const value = dict[element.dataset.i18nAria];
      if (typeof value === 'string') element.setAttribute('aria-label', value);
    });

    if (detectedLanguage) detectedLanguage.textContent = LANGUAGE_NAMES[systemLang];
    // Keep the crawlable Italian metadata unless the visitor picked a language.
    const metaDict = prefs.lang === 'system' ? copy.it : dict;
    document.title = metaDict.docTitle;
    setMeta('meta[name="description"]', metaDict.docDescription);
    setMeta('meta[property="og:title"]', metaDict.ogTitle);
    setMeta('meta[property="og:description"]', metaDict.ogDescription);
    return lang;
  }

  function setMeta(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.setAttribute('content', value);
  }

  function formatPace(ms, lang = 'it') {
    const seconds = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(ms / 1000);
    return `${seconds} s`;
  }

  function paceLanguage(input) {
    const scope = input.closest('[lang]');
    return (scope && scope.lang) || 'it';
  }

  function updatePaceControl(input, output, scale, value) {
    const lang = paceLanguage(input);
    input.value = String(value);
    const min = Number(input.min);
    const max = Number(input.max);
    input.style.setProperty('--pace-fill', `${max > min ? ((value - min) / (max - min)) * 100 : 0}%`);
    input.setAttribute('aria-valuetext', new Intl.NumberFormat(lang, {
      style: 'unit',
      unit: 'second',
      unitDisplay: 'long',
    }).format(value / 1000));
    if (output) output.textContent = formatPace(value, lang);
    if (scale) {
      if (!scale.children.length) {
        PACE_TICKS.forEach(tickValue => {
          const tick = document.createElement('span');
          tick.dataset.pace = String(tickValue);
          scale.appendChild(tick);
        });
      }
      const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
      scale.querySelectorAll('[data-pace]').forEach(tick => {
        const tickValue = Number(tick.dataset.pace);
        tick.style.setProperty('--at', max > min ? (tickValue - min) / (max - min) : 0);
        tick.textContent = number.format(tickValue / 1000);
      });
    }
  }

  function syncControls(prefs, { languageInputs, themeInputs, namesInput, paceInputs, paceOutput, paceScale }) {
    languageInputs.forEach(input => { input.checked = input.value === prefs.lang; });
    themeInputs.forEach(input => { input.checked = input.value === prefs.theme; });
    paceInputs.forEach(input => updatePaceControl(input, paceOutput, paceScale, prefs.pace));
    namesInput.checked = prefs.names;
  }

  function bindSettings(prefs, { languageInputs, themeInputs, namesInput, paceInputs, paceOutput, paceScale }, { persistPrefs, onChange }) {
    languageInputs.forEach(input => {
      input.addEventListener('change', () => {
        if (!input.checked) return;
        prefs.lang = input.value;
        persistPrefs();
        onChange('lang');
      });
    });
    themeInputs.forEach(input => {
      input.addEventListener('change', () => {
        if (!input.checked) return;
        prefs.theme = input.value;
        persistPrefs();
        onChange('theme');
      });
    });
    namesInput.addEventListener('change', () => {
      prefs.names = namesInput.checked;
      persistPrefs();
      onChange('names');
    });
    paceInputs.forEach(input => {
      const update = () => {
        prefs.pace = Number(input.value);
        updatePaceControl(input, paceOutput, paceScale, prefs.pace);
      };
      input.addEventListener('input', () => {
        update();
        onChange('pace');
      });
      input.addEventListener('change', () => {
        update();
        persistPrefs();
        onChange('pace');
      });
    });
  }

  function openDialog(dialog) {
    document.documentElement.classList.add('modal-open');
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog, value = '') {
    if (typeof dialog.close === 'function' && dialog.open) {
      dialog.close(value);
    } else {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    }
    syncModalLock();
  }

  function syncModalLock() {
    if (!document.querySelector('dialog[open]')) {
      document.documentElement.classList.remove('modal-open');
    }
  }

  function createDrawCooldown({ button, label, duration, text }) {
    let timer = null;
    let durationMs = duration;

    function render() {
      const active = timer !== null;
      if (active) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
      button.classList.toggle('is-cooling', active);
      label.textContent = text(active);
    }

    function clear() {
      if (timer !== null) {
        root.clearTimeout(timer);
        timer = null;
      }
      render();
    }

    function setDuration(ms) {
      durationMs = ms;
      button.style.setProperty('--draw-cooldown', `${ms}ms`);
    }

    function start() {
      if (timer !== null) root.clearTimeout(timer);
      timer = root.setTimeout(clear, durationMs);
      render();
    }

    setDuration(duration);
    return { start, clear, render, setDuration, active: () => timer !== null };
  }

  function bindShortcut({ drawButton, canDraw = () => true, draw }) {
    document.addEventListener('keydown', event => {
      if (event.repeat || event.defaultPrevented) return;
      if (event.key !== ' ' && event.code !== 'Space') return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.querySelector('dialog[open]')) return;
      const target = event.target;
      if (target instanceof Element && target.closest('button, a, input, select, textarea, [contenteditable]')) return;
      if (drawButton.disabled || !canDraw()) return;
      event.preventDefault();
      draw();
    });
  }

  root.BingoCommon = {
    TOTAL,
    DEFAULT_PACE_MS,
    DRAW_PACES,
    PACE_TICKS,
    formatPace,
    PREFS_KEY,
    LANGUAGES,
    LANGUAGE_NAMES,
    randomIndex,
    readStored,
    writeStored,
    removeStored,
    storageAvailable,
    loadPrefs,
    detectSystemLanguage,
    applyTheme,
    applyLanguage,
    syncControls,
    bindSettings,
    createDrawCooldown,
    openDialog,
    closeDialog,
    syncModalLock,
    bindShortcut,
  };
})(globalThis);
