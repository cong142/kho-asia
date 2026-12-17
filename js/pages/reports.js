import { api } from '../api.js';
import { h, table, fmtNum, toast } from '../ui.js';

const stat = (label, value, cls = '') =>
  h('div', { class: 'card' }, h('div', { class: 'muted' }, label), h('div', { class: 'stat ' + cls }, value));

export default {
  id: 'reports',
  title: 'Báo cáo tháng',
  roles: ['admin'],
  async render(box) {
    const now = new Date();
    let month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const out = h('div', {});
    const picker = h('input', { type: 'month', value: month, onchange: e => { if (e.target.value) { month = e.target.value; load(); } } });

    async function load() {
      try {
        const d = await api('reports.monthly', { month });
        draw(d);
      } catch (e) { toast(e.message, true); }
    }

    function draw(d) {
      const s = d.selected;
      out.replaceChildren(
        h('div', { class: 'cards' },
          stat('Vốn nhập trong tháng', fmtNum(s.nhapVon) + 'đ'),
          stat('Doanh thu', fmtNum(s.doanhThu) + 'đ'),
          stat('Giá vốn hàng bán', fmtNum(s.giaVon) + 'đ'),
          stat('Lợi nhuận gộp', fmtNum(s.loiNhuan) + 'đ', s.loiNhuan < 0 ? 'low' : ''),
          stat('SL nhập / SL bán', `${fmtNum(s.nhapQty)} / ${fmtNum(s.banQty)}`)
        ),
        h('h3', {}, 'Theo shop'),
        table([
          { label: 'Shop', render: r => r.name },
          { label: 'SL bán', num: true, render: r => fmtNum(r.qty) },
          { label: 'Doanh thu', num: true, render: r => fmtNum(r.rev) },
        ], [
          { name: 'Shop chính', qty: s.banQtyMain, rev: s.doanhThuMain },
          { name: 'Shop HT', qty: s.banQtyHT, rev: s.doanhThuHT },
        ]),
        h('h3', { style: 'margin-top:16px' }, `Chi tiết theo MÃ SP — tháng ${d.month}`),
        table([
          { label: 'MÃ SP', render: r => r.sku },
          { label: 'Tên hàng', render: r => r.name },
          { label: 'SL nhập', num: true, render: r => fmtNum(r.nhapQty) },
          { label: 'Vốn nhập', num: true, render: r => fmtNum(r.nhapVon) },
          { label: 'SL bán', num: true, render: r => fmtNum(r.banQty) },
          { label: 'Trong đó HT', num: true, render: r => fmtNum(r.banHT) },
          { label: 'Doanh thu', num: true, render: r => fmtNum(r.doanhThu) },
          { label: 'Lợi nhuận', num: true, render: r => h('span', { class: r.loiNhuan < 0 ? 'low' : '' }, fmtNum(r.loiNhuan)) },
        ], d.rows, 'Tháng này chưa có giao dịch'),
        h('h3', { style: 'margin-top:16px' }, `Tổng hợp cả năm ${d.year}`),
        table([
          { label: 'THÁNG', render: r => r.month.slice(5) },
          { label: 'Vốn nhập', num: true, render: r => fmtNum(r.nhapVon) },
          { label: 'SL bán', num: true, render: r => fmtNum(r.banQty) },
          { label: 'Doanh thu', num: true, render: r => fmtNum(r.doanhThu) },
          { label: 'Giá vốn', num: true, render: r => fmtNum(r.giaVon) },
          { label: 'Lợi nhuận', num: true, render: r => h('span', { class: r.loiNhuan < 0 ? 'low' : '' }, fmtNum(r.loiNhuan)) },
        ], d.months)
      );
    }

    box.append(h('div', { class: 'toolbar' }, h('span', {}, 'Chọn tháng:'), picker), out);
    await load();
  },
};
