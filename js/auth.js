// Đăng nhập Google (Google Identity Services) + lưu token trong sessionStorage.
import { CONFIG } from './config.js';

const KEY = 'inv_id_token';

export const getToken = () => sessionStorage.getItem(KEY);
export const setToken = t => sessionStorage.setItem(KEY, t);
export const clearToken = () => sessionStorage.removeItem(KEY);

export function renderGoogleButton(container, onToken) {
  const init = () => {
    google.accounts.id.initialize({
      client_id: CONFIG.CLIENT_ID,
      callback: r => onToken(r.credential),
      auto_select: false,
    });
    google.accounts.id.renderButton(container, { theme: 'outline', size: 'large', text: 'signin_with', locale: 'vi' });
  };
  if (window.google?.accounts?.id) return init();
  const timer = setInterval(() => {
    if (window.google?.accounts?.id) { clearInterval(timer); init(); }
  }, 100);
}

export function logout() {
  clearToken();
  window.google?.accounts?.id?.disableAutoSelect();
}
