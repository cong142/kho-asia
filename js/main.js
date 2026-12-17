// Khởi động ứng dụng: đăng nhập -> dựng khung -> điều hướng trang (router theo #hash).
import { api } from './api.js';
import { getToken, setToken, clearToken, logout, renderGoogleButton } from './auth.js';
import { h, toast } from './ui.js';

import dashboard from './pages/dashboard.js';
import products from './pages/products.js';
import stock from './pages/stock.js';
import reports from './pages/reports.js';
import users from './pages/users.js';

// ĐĂNG KÝ TRANG: muốn thêm trang mới, tạo file trong js/pages/ rồi thêm vào mảng này.
const PAGES = [dashboard, products, stock, reports, users];

const app = document.getElementById('app');
let user = null;
let content = null;

function showLogin(message = '') {
  user = null;
  const btn = h('div', { class: 'gbtn' });
  app.replaceChildren(
    h('div', { class: 'login' },
      h('h1', {}, 'KHO ASIA'),
      h('div', { class: 'muted' }, 'Đăng nhập bằng Gmail đã được admin mời'),
      btn,
      h('div', { class: 'error' }, message))
  );
  renderGoogleButton(btn, async credential => {
    setToken(credential);
    try {
      user = await api('me');
      showApp();
    } catch (e) {
      clearToken();
      showLogin(e.message);
    }
  });
}

function showApp() {
  const nav = h('nav', {});
  content = h('main', { class: 'content' });
  app.replaceChildren(
    h('div', { class: 'layout' },
      h('aside', { class: 'sidebar' },
        h('div', { class: 'brand' }, '📦 KHO ASIA'),
        nav,
        h('div', { class: 'me' },
          h('b', {}, user.name), user.email, ' (', user.role, ')', h('br'),
          h('button', { class: 'secondary small', style: 'margin-top:8px', onclick: () => { logout(); showLogin(); } }, 'Đăng xuất'))),
      content)
  );
  PAGES.filter(p => p.roles.includes(user.role)).forEach(p =>
    nav.append(h('a', { href: '#/' + p.id, 'data-id': p.id }, p.title))
  );
  renderRoute();
}

async function renderRoute() {
  if (!user) return;
  const allowed = PAGES.filter(p => p.roles.includes(user.role));
  const id = location.hash.replace('#/', '');
  const page = allowed.find(p => p.id === id) || allowed[0];
  document.querySelectorAll('.sidebar nav a').forEach(a => a.classList.toggle('active', a.dataset.id === page.id));
  content.replaceChildren(h('h2', {}, page.title), h('div', { class: 'muted' }, 'Đang tải...'));
  try {
    const box = h('div', {});
    await page.render(box, { user });
    content.replaceChildren(h('h2', {}, page.title), box);
  } catch (e) {
    if (user) toast(e.message, true);
  }
}

window.addEventListener('hashchange', renderRoute);
window.addEventListener('auth-expired', e => { if (user) showLogin(e.detail || 'Phiên đăng nhập đã hết hạn'); });

(async function boot() {
  if (getToken()) {
    try {
      user = await api('me');
      return showApp();
    } catch (e) { /* rơi xuống màn đăng nhập */ }
  }
  showLogin();
})();
