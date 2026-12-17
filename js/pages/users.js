import { api } from '../api.js';
import { h, table, fmtTime, formModal, toast, confirmBox } from '../ui.js';

export default {
  id: 'users',
  title: 'Nhân viên',
  roles: ['admin'],
  async render(box, { user }) {
    const list = await api('users.list');
    const reload = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

    async function patch(email, data) {
      try { await api('users.update', { email, ...data }); toast('Đã cập nhật'); reload(); }
      catch (e) { toast(e.message, true); }
    }

    async function remove(u) {
      if (!(await confirmBox(`Xóa ${u.email} khỏi hệ thống?`))) return;
      try { await api('users.delete', { email: u.email }); toast('Đã xóa'); reload(); }
      catch (e) { toast(e.message, true); }
    }

    function invite() {
      formModal({
        title: 'Mời nhân viên',
        submitText: 'Mời',
        fields: [
          { name: 'email', label: 'Địa chỉ Gmail', type: 'email', required: true },
          { name: 'name', label: 'Tên hiển thị' },
          { name: 'role', label: 'Vai trò', type: 'select', value: 'staff',
            options: [{ value: 'staff', label: 'Nhân viên' }, { value: 'admin', label: 'Admin' }] },
          { name: 'sendMail', label: 'Gửi email thông báo (cần điền APP_URL ở backend)', type: 'checkbox', value: false },
        ],
        onSubmit: async v => { await api('users.invite', v); toast('Đã mời ' + v.email); reload(); },
      });
    }

    box.append(
      h('div', { class: 'toolbar' }, h('div', { class: 'spacer' }), h('button', { onclick: invite }, '+ Mời nhân viên')),
      table([
        { label: 'Email', render: r => r.email },
        { label: 'Tên', render: r => r.name },
        { label: 'Vai trò', render: r => h('span', { class: 'tag ' + r.role }, r.role) },
        { label: 'Trạng thái', render: r => h('span', { class: 'tag ' + r.status }, r.status === 'active' ? 'Hoạt động' : 'Đã khóa') },
        { label: 'Ngày mời', render: r => fmtTime(r.created_at) },
        {
          label: '', cls: 'actions',
          render: r => r.email === user.email ? h('span', { class: 'muted' }, '(bạn)') : [
            h('button', { class: 'secondary small', onclick: () => patch(r.email, { status: r.status === 'active' ? 'disabled' : 'active' }) },
              r.status === 'active' ? 'Khóa' : 'Mở khóa'),
            h('button', { class: 'secondary small', onclick: () => patch(r.email, { role: r.role === 'admin' ? 'staff' : 'admin' }) },
              r.role === 'admin' ? 'Hạ xuống NV' : 'Lên admin'),
            h('button', { class: 'danger small', onclick: () => remove(r) }, 'Xóa'),
          ],
        },
      ], list)
    );
  },
};
