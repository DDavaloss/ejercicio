import { useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'ej_theme_mode';

export function getStoredThemeMode() {
  if (typeof window === 'undefined') return 'auto';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === 'light' || stored === 'dark' || stored === 'auto' ? stored : 'auto';
}

export function resolveTheme(mode, now = new Date()) {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  const hour = now.getHours();
  return hour >= 7 && hour < 19 ? 'light' : 'dark';
}

export function applyTheme(mode) {
  const resolved = resolveTheme(mode);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(resolved);
    root.style.colorScheme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', resolved === 'light' ? '#f1f5f9' : '#090d16');
    }
  }
  return resolved;
}

export function useTheme() {
  const [mode, setModeState] = useState(() => getStoredThemeMode());
  const [resolved, setResolved] = useState(() => resolveTheme(getStoredThemeMode()));

  useEffect(() => {
    setResolved(applyTheme(mode));
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    }

    if (mode !== 'auto') return undefined;

    const syncAuto = () => {
      setResolved(applyTheme('auto'));
    };

    const intervalId = window.setInterval(syncAuto, 60 * 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncAuto();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode]);

  function setMode(nextMode) {
    if (nextMode === 'auto' || nextMode === 'light' || nextMode === 'dark') {
      setModeState(nextMode);
    }
  }

  function cycleMode() {
    setModeState((prev) => (prev === 'auto' ? 'light' : prev === 'light' ? 'dark' : 'auto'));
  }

  return { mode, resolved, setMode, cycleMode };
}
