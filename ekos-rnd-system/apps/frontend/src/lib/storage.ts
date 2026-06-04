import Cookies from 'js-cookie';

/**
 * Secure cookie storage for sensitive data
 * Using HttpOnly flags when possible (server-side)
 * Frontend can manage refresh tokens in Secure, SameSite cookies
 */

const COOKIE_OPTIONS = {
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'none' as const, // allow cross-site auth cookies for frontend/backend separation
  path: '/',
};

export const secureStorage = {
  /**
   * Set secure token (use for refresh token)
   * HttpOnly cookies cannot be set from client, but we can use Secure + SameSite
   */
  setToken(name: string, value: string, expiryDays: number = 7) {
    Cookies.set(name, value, {
      ...COOKIE_OPTIONS,
      expires: expiryDays,
    });
  },

  /**
   * Get token from cookie
   */
  getToken(name: string): string | undefined {
    return Cookies.get(name);
  },

  /**
   * Remove token
   */
  removeToken(name: string) {
    Cookies.remove(name, { path: '/' });
  },

  /**
   * Clear all auth tokens
   */
  clearAllTokens() {
    Cookies.remove('accessToken', { path: '/' });
    Cookies.remove('refreshToken', { path: '/' });
    Cookies.remove('tenantId', { path: '/' });
  },

  /**
   * Set user session data (non-sensitive)
   * This can be encrypted if needed for extra security
   */
  setSessionData(key: string, value: string) {
    Cookies.set(key, value, COOKIE_OPTIONS);
  },

  /**
   * Get session data
   */
  getSessionData(key: string): string | undefined {
    return Cookies.get(key);
  },
};

/**
 * Local storage for non-sensitive user preferences
 */
export const userPreferences = {
  setTheme(theme: 'light' | 'dark') {
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
    }
  },

  getTheme(): 'light' | 'dark' {
    if (typeof window === 'undefined') return 'light';
    return (localStorage.getItem('theme') as 'light' | 'dark') || 'light';
  },

  setLanguage(language: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', language);
    }
  },

  getLanguage(): string {
    if (typeof window === 'undefined') return 'en';
    return localStorage.getItem('language') || 'en';
  },

  clearPreferences() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('theme');
      localStorage.removeItem('language');
    }
  },
};
