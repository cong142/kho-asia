import { api } from '../api.js';
import { h, table, fmtNum, formModal, toast, confirmBox } from '../ui.js';

export default {
  id: 'products',
  title: 'Sản phẩm',
  roles: ['admin', 'staff'],
  async render(box, { user }) {
    const isAdmin = user.role === 'admin';
    const items = await api('products.list');
    const listBox = h('div', {});
    const search = h('input', { placeholder: 'Tìm mã SP / tên / mã HT...', oninput: draw });

    const reload = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

    // Các ô nhập tay — khớp cột trong file CỘT WEB.xlsx
    function fields(p = {}) {
      const isNew = !p.sku;
      return [
        { name: 'sku', label: 'MÃ SP', required: true, value: p.sku || '', readonly: !isNew },
        { name: 'name', label: 'Tên hàng', required: true, value: p.name || '' },
        { name: 'spec', label: 'Thông số', value: p.spec || '' },
        { name: 'color', label: 'Màu sắc', value: p.color || '' },
        { name: 'cny', label: 'Tệ (giá nhân dân tệ)', type: 'number', value: p.cny ?? 0 },
        { name: 'cost', label: 'GIÁ MUA', type: 'number', value: p.cost ?? 0 },
        { name: 'link', label: 'LINK', value: p.link || '' },
        { name: 'price', label: 'GIÁ BÁN', type: 'number', value: p.price ?? 0 },
        { name: 'ma_ht', label: 'MÃ HT (mã bên shop HT)', value: p.ma_ht || '' },
        { name: 'phan_loai_ht', label: 'PHÂN LOẠI HT', value: p.phan_loai_ht || '' },
        { name: 'sl_ht', label: 'SL HT (số lượng đưa sang shop HT)', type: 'number', value: p.sl_ht ?? 0 },
        { name: 'min_stock', label: 'Tồn tối thiểu (cảnh báo)', type: 'number', value: p.min_stock ?? 0 },
        { name: 'note', label: 'GHI CHÚ', type: 'textarea', value: p.note || '' },
      ];
    }

    function openForm(p) {
      formModal({
        title: p ? 'Sửa sản phẩm' : 'Thêm sản phẩm',
        fields: fields(p),
        onSubmit: async v => {
          await api('products.save', { ...v, isNew: !p });
          toast('Đã lưu');
          reload();
        },
      });
    }

    async function syncSapo(e) {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Đang đồng bộ...';
      try {
        const r = await api('sapo.sync');
        toast(`Sapo: khớp ${r.matched}/${r.products} mã SP` + (r.missing.length ? ` (chưa khớp: ${r.missing.join(', ')})` : ''));
        reload();
      } catch (ex) {
        toast(ex.message, true);
        btn.disabled = false;
        btn.textContent = '↻ Đồng bộ Sapo';
      }
    }

    async function remove(p) {
      if (!(await confirmBox(`Xóa MÃ SP ${p.sku}?`))) return;
      try { await api('products.delete', { sku: p.sku }); toast('Đã xóa'); reload(); }
      catch (e) { toast(e.message, true); }
    }

    function draw() {
      const q = search.value.toLowerCase();
      const rows = items.filter(p => (p.sku + ' ' + p.name + ' ' + p.ma_ht).toLowerCase().includes(q));
      const cols = [
        { label: 'MÃ SP', render: r => r.sku },
        { label: 'Tên hàng', render: r => r.name },
        { label: 'Thông số', render: r => r.spec },
        { label: 'Màu sắc', render: r => r.color },
        { label: 'Tệ', num: true, render: r => fmtNum(r.cny) },
        { label: 'GIÁ MUA', num: true, render: r => fmtNum(r.cost) },
        { label: 'LINK', render: r => r.link ? h('a', { href: r.link, target: '_blank', rel: 'noopener noreferrer' }, 'Mở') : '' },
        { label: 'GIÁ BÁN', num: true, render: r => fmtNum(r.price) },
        { label: 'SL NHẬP', num: true, render: r => fmtNum(r.nhap) },
        { label: 'Tổng cộng', num: true, render: r => fmtNum(r.tong_von) },
        { label: 'ĐÃ BÁN', num: true, render: r => fmtNum(r.da_ban) },
        { label: 'SL CÒN', num: true, render: r => h('span', { class: r.con <= r.min_stock ? 'low' : '' }, fmtNum(r.con)) },
        { label: 'CÓ THỂ BÁN', num: true, render: r => fmtNum(r.co_the_ban) },
        { label: 'HOÀN VỐN', num: true, render: r => h('span', { class: r.hoan_von < 0 ? 'low' : '' }, fmtNum(r.hoan_von)) },
        { label: 'GHI CHÚ', render: r => r.note },
        { label: 'MÃ HT', render: r => r.ma_ht },
        { label: 'PHÂN LOẠI HT', render: r => r.phan_loai_ht },
        { label: 'SL HT', num: true, render: r => fmtNum(r.sl_ht) },
        { label: 'ĐÃ BÁN HT', num: true, render: r => fmtNum(r.da_ban_ht) },
        { label: 'CÒN HT', num: true, render: r => fmtNum(r.con_ht) },
      ];
      if (isAdmin) cols.push({
        label: '', cls: 'actions',
        render: r => [
          h('button', { class: 'secondary small', onclick: () => openForm(r) }, 'Sửa'),
          h('button', { class: 'danger small', onclick: () => remove(r) }, 'Xóa'),
        ],
      });
      listBox.replaceChildren(table(cols, rows));
    }

    box.append(
      h('div', { class: 'toolbar' }, search, h('div', { class: 'spacer' }),
        isAdmin ? h('button', { class: 'secondary', onclick: syncSapo }, '↻ Đồng bộ Sapo') : null,
        isAdmin ? h('button', { onclick: () => openForm() }, '+ Thêm sản phẩm') : null),
      listBox
    );
    draw();
  },
};
