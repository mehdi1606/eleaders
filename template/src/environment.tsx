// Environment Configuration
export const base_path = '/';
export const img_path = '/';

// API Configuration
// Empty string = relative URLs (/api/v1/...) — works with any domain or tunnel
// without needing to rebuild. Nginx proxies /api/ to the backend automatically.
// Override with REACT_APP_API_URL only when running the dev server standalone (npm start).
export const API_BASE_URL = process.env.REACT_APP_API_URL || '';
export const API_VERSION = '/api/v1';
export const API_URL = `${API_BASE_URL}${API_VERSION}`;

// WebSocket Configuration
export const WS_URL = process.env.REACT_APP_WS_URL || `ws://${window.location.host}/ws`;

// Token Configuration
export const ACCESS_TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';
export const USER_KEY = 'user';

// App Configuration
export const APP_NAME = 'Academy';
export const DEFAULT_PAGE_SIZE = 10;

/**
 * Converts a file path (relative or already absolute) to a full HTTP URL.
 *
 * - If the path is already an absolute URL (starts with "http"), returns it as-is.
 * - If the path is a relative storage path (e.g. "courses/thumbnails/abc.jpg"),
 *   prepends the backend base-url + "/files/".
 * - If the path is null/empty, returns undefined so <img> can use its fallback.
 */
export const getFileUrl = (path?: string | null): string | undefined => {
  if (!path) return undefined;
  if (path.startsWith('http')) return path;
  // Already a root-relative URL (e.g. "/files/..." from the backend) — use as-is
  // so we don't double-prefix. Works on any origin via the Nginx /files/ proxy.
  if (path.startsWith('/')) return path;
  // Legacy raw relative path (e.g. "courses/thumb.jpg"): encode each segment so
  // spaces/special chars don't break the URL, preserving folder slashes.
  const encoded = path.split('/').map(seg => encodeURIComponent(seg)).join('/');
  return `${API_BASE_URL}/files/${encoded}`;
};
