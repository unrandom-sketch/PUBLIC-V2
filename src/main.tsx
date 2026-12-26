import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LightApp from './AppLight';
import darkStyles from './styles.css?inline';
import lightStyles from './styles-light.css?inline';
import { Moon, Sun } from 'lucide-react';

type Theme = 'dark' | 'light';
const switchStyles = `
.theme-switch {
  position: fixed; right: 20px; bottom: max(18px, env(safe-area-inset-bottom));
  z-index: 100; display: inline-flex; align-items: center; justify-content: center; gap: 9px;
  min-height: 48px; padding: 0 17px; border: 1px solid var(--line, #4a4a4a);
  border-radius: 999px; background: var(--panel, var(--surface, #fff));
  color: var(--text, var(--ink, #171717)); box-shadow: 0 8px 28px #0003;
  font: 600 13px/1 'DM Sans', sans-serif; cursor: pointer;
  transition: transform .18s ease, background .2s ease, border-color .2s ease;
}
.theme-switch:hover { transform: translateY(-2px); }
.theme-switch:focus-visible { outline: 3px solid var(--gold, #b59a67); outline-offset: 3px; }
.theme-switch svg { flex: 0 0 auto; }
@media (max-width: 560px) {
  .theme-switch { right: 14px; bottom: max(14px, env(safe-area-inset-bottom)); min-height: 46px; }
}
@media (prefers-reduced-motion: reduce) { .theme-switch { transition: none; } }
`;

function PublicSite() {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return window.localStorage.getItem('unrandom-public-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.style.colorScheme = theme;
    try { window.localStorage.setItem('unrandom-public-theme', theme); } catch {}
  }, [theme]);

  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
  return <>
    <style>{(theme === 'dark' ? darkStyles : lightStyles) + switchStyles}</style>
    {theme === 'dark' ? <App key="dark" /> : <LightApp key="light" />}
    <button
      className="theme-switch"
      type="button"
      onClick={() => setTheme(nextTheme)}
      aria-label={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
      title={theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'}
    >
      {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
      <span>Version {theme === 'dark' ? 'claire' : 'sombre'}</span>
    </button>
  </>;
}

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><PublicSite /></React.StrictMode>);
