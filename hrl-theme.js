(() => {
  'use strict';
  const STORAGE_KEY = 'hrl.theme.v1';
  const VALID = new Set(['auto', 'light', 'dark']);
  const LABELS = {
    auto: 'Тема: авто',
    light: 'Тема: светлая',
    dark: 'Тема: тёмная',
  };

  function getSystemDark() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function nextThemeMode(current, systemDark) {
    const mode = VALID.has(current) ? current : 'auto';
    if (mode === 'auto') return systemDark ? 'light' : 'dark';
    if (mode === 'dark') return systemDark ? 'auto' : 'light';
    return systemDark ? 'dark' : 'auto';
  }

  function readStored() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return VALID.has(value) ? value : 'auto';
    } catch {
      return 'auto';
    }
  }

  function writeStored(mode) {
    try {
      if (mode === 'auto') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, mode);
    } catch {}
  }

  function updateButtons(mode) {
    if (typeof document === 'undefined') return;
    const isDark = mode === 'dark' || (mode === 'auto' && getSystemDark());
    const label = LABELS[mode] || LABELS.auto;
    for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
      btn.textContent = label;
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('title', 'Переключить тему оформления (светлая / тёмная / авто)');
    }
  }

  function applyTheme(mode) {
    const safeMode = VALID.has(mode) ? mode : 'auto';
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (safeMode === 'auto') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', safeMode);
      const isDark = safeMode === 'dark' || (safeMode === 'auto' && getSystemDark());
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', isDark ? '#1d1712' : '#e6d8b8');
      updateButtons(safeMode);
    }
    return safeMode;
  }

  function cycleTheme() {
    const current = readStored();
    const next = nextThemeMode(current, getSystemDark());
    writeStored(next);
    return applyTheme(next);
  }

  const api = {
    STORAGE_KEY,
    LABELS,
    nextThemeMode,
    getMode: readStored,
    applyTheme,
    cycleTheme,
  };
  if (typeof globalThis !== 'undefined') globalThis.HRLTheme = api;

  if (typeof document !== 'undefined') {
    applyTheme(readStored());

    const bind = () => {
      updateButtons(readStored());
      for (const btn of document.querySelectorAll('[data-theme-toggle]')) {
        if (btn.dataset.themeBound) continue;
        btn.dataset.themeBound = '1';
        btn.addEventListener('click', cycleTheme);
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bind);
    } else {
      bind();
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY || event.key === null) {
          applyTheme(readStored());
        }
      });
      if (typeof window.matchMedia === 'function') {
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
          if (readStored() === 'auto') applyTheme('auto');
        };
        if (typeof mq.addEventListener === 'function') mq.addEventListener('change', onChange);
      }
    }
  }
})();
