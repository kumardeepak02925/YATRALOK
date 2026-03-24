export const getApiBaseUrl = () => {
  // 1) Prefer explicit env override (best for real devices)
  const envBase = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE) ? import.meta.env.VITE_API_BASE : '';
  if (envBase) return envBase.replace(/\/$/, '');

  // 1b) Allow runtime override without rebuild (set once in app console or a small settings screen)
  try {
    const ls = typeof window !== 'undefined' ? window.localStorage.getItem('yt_api_base') : '';
    if (ls) return ls.replace(/\/$/, '');
  } catch (_) {}

  // 2) Fallback: auto-detect Android emulator vs web
  try {
    const isAndroid = /Android/i.test(navigator.userAgent);
    const host = isAndroid ? '10.0.2.2' : 'localhost';
    const port = 5000;
    return `http://${host}:${port}`;
  } catch (_) {
    return 'http://localhost:5000';
  }
};


