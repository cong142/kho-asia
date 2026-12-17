import { api } from '../api.js';
import { h, table, fmtNum, fmtTime } from '../ui.js';

export default {
  id: 'dashboard',
  title: 'Tổng quan',
  roles: ['admin', 'staff'],
  async render(box) {
    const d = await api('dashboard');
    box.append(
      h('div', { class: 'cards' },
        h('div', { class: 'card' }, h('div', { class: 'muted' }, 'Số SKU'), h('div', { class: 'stat' }, fmtNum(d.totalSkus))),
        h('div', { class: 'card' }, h('div', { class: 'muted' }, 'Tổng tồn kho'), h('div', { class: 'stat' }, fmtNum(d.totalUnits))),
        h('div', { class: 'card' }, h('div', { class: 'muted' }, 'Giá trị tồn (giá vốn)'), h('div', { class: 'stat' }, fmtNum(d.stockValue) + 'đ')),
        h('div', { class: 'card' }, h('div', { class: 'muted' }, 'SKU sắp hết'), h('div', { class: 'stat' }, fmtNum(d.lowStock.length)))
      ),
      h('h3', {}, 'Sắp hết hàng'),
      table([
        { label: 'SKU', render: r => r.sku },
        { label: 'Tên', render: r => r.name },
        { label: 'Tồn', num: true, render: r => h('span', { class: 'low' }, fmtNum(r.stock)) },
        { label: 'Tối thiểu', num: true, render: r => fmtNum(r.min_stock) },
      ], d.lowStock, 'Không có SKU nào sắp hết 🎉'),
      h('h3', { style: 'margin-top:16px' }, 'Giao dịch gần đây'),
      table([
        { label: 'Thời gian', render: r => fmtTime(r.time) },
        { label: 'SKU', render: r => r.sku },
        { label: 'Loại', render: r => h('span', { class: 'tag ' + r.type }, r.type) },
        { label: 'SL', num: true, render: r => fmtNum(r.qty) },
        { label: 'Người thực hiện', render: r => r.user },
      ], d.recent)
    );
  },
};
