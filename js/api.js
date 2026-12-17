// Gọi backend Apps Script. Mọi trang chỉ dùng hàm api(action, payload).
import { CONFIG } from './config.js';
import { getToken, clearToken } from './auth.js';

export async function api(action, payload = {}) {
  let res;
  try {
    // Dùng text/plain để trình duyệt không gửi preflight CORS (Apps Script không hỗ trợ OPTIONS)
    res = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload, token: getToken() }),
    });
  } catch (e) {
    throw new Error('Không kết nối được máy chủ. Kiểm tra mạng hoặc API_URL.');
  }
  let json;
  try { json = await res.json(); }
  catch (e) { throw new Error('Máy chủ trả về dữ liệu lạ. Kiểm tra lại cách Deploy (Who has access = Anyone).'); }

  if (!json.ok) {
    if (json.code === 'AUTH') {
      clearToken();
      window.dispatchEvent(new CustomEvent('auth-expired', { detail: json.error }));
    }
    throw new Error(json.error);
  }
  return json.data;
}
