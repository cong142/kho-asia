import { api } from '../api.js';
import { h, table, fmtNum, fmtTime, toast } from '../ui.js';

export default {
  id: 'stock',
  title: 'Nhập / Xuất kho',
  roles: ['admin', 'staff'],
  async render(box) {
    const [products, txs] = await Promise.all([api('products.list'), api('stock.list', { limit: 100 })]);

    const sku = h('select', {}, products.map(p => h('option', { value: p.sku }, `${p.sku} — ${p.name} (tồn ${p.stock})`)));
    const type = h('select', {},
      h('option', { value: 'IN' }, 'Nhập kho'),
      h('option', { value: 'OUT' }, 'Xuất kho'),
      h('option', { value: 'ADJUST' }, 'Điều chỉnh (+/-)'));
    const shop = h('select', {},
      h('option', { value: 'main' }, 'Shop chính'),
      h('option', { value: 'HT' }, 'Shop HT'));
    const shopLabel = h('label', {}, h('span', {}, 'Bán ở shop (khi xuất)'), shop);
    const qty = h('input', { type: 'number', step: '1', placeholder: 'Số lượng', required: true });
    const note = h('input', { placeholder: 'Ghi chú (mã đơn Shopee, lý do...)' });
    const btn = h('button', { type: 'submit' }, 'Ghi nhận');

    const form = h('form', { class: 'card inline-form' },
      h('label', {}, h('span', {}, 'Sản phẩm'), sku),
      h('label', {}, h('span', {}, 'Loại'), type),
      shopLabel,
      h('label', {}, h('span', {}, 'Số lượng'), qty),
      h('label', {}, h('span', {}, 'Ghi chú'), note),
      btn);
    const syncShop = () => { shopLabel.style.display = type.value === 'OUT' ? '' : 'none'; };
    type.addEventListener('change', syncShop);
    syncShop();

    form.addEventListener('submit', async e => {
      e.preventDefault();
      btn.disabled = true;
      try {
        await api('stock.add', { sku: sku.value, type: type.value, qty: Number(qty.value), shop: shop.value, note: note.value });
        toast('Đã ghi nhận');
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      } catch (ex) {
        toast(ex.message, true);
        btn.disabled = false;
      }
    });

    box.append(
      products.length ? form : h('div', { class: 'card empty' }, 'Chưa có sản phẩm. Nhờ admin thêm sản phẩm trước.'),
      h('h3', {}, 'Lịch sử gần đây'),
      table([
        { label: 'Thời gian', render: r => fmtTime(r.time) },
        { label: 'SKU', render: r => r.sku },
        { label: 'Loại', render: r => h('span', { class: 'tag ' + r.type }, r.type) },
        { label: 'SL', num: true, render: r => fmtNum(r.qty) },
        { label: 'Shop', render: r => r.shop === 'HT' ? 'HT' : r.shop === 'main' ? 'Chính' : '' },
        { label: 'Ghi chú', render: r => r.note },
        { label: 'Người thực hiện', render: r => r.user },
      ], txs)
    );
  },
};
