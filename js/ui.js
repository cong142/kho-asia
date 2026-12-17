// Các hàm dựng giao diện dùng chung. Không dùng innerHTML để tránh lỗi XSS.

/** h('div', {class:'x', onclick: fn}, 'text', childNode, ...) */
export function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  kids.flat(Infinity).forEach(c => {
    if (c == null || c === false) return;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  });
  return e;
}

export function toast(msg, isError = false) {
  const t = h('div', { class: 'toast' + (isError ? ' error' : '') }, msg);
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), 3500);
}

export const fmtNum = n => Number(n || 0).toLocaleString('vi-VN');
export const fmtTime = iso => (iso ? new Date(iso).toLocaleString('vi-VN') : '');

/**
 * Bảng dữ liệu. columns: [{label, render: row => node|string, num?: true}]
 */
export function table(columns, rows, emptyText = 'Chưa có dữ liệu') {
  if (!rows.length) return h('div', { class: 'card empty' }, emptyText);
  return h('div', { class: 'table-wrap card', style: 'padding:0' },
    h('table', {},
      h('thead', {}, h('tr', {}, columns.map(c => h('th', { class: c.num ? 'num' : '' }, c.label)))),
      h('tbody', {}, rows.map(r =>
        h('tr', {}, columns.map(c => h('td', { class: (c.num ? 'num ' : '') + (c.cls || '') }, c.render(r))))
      ))
    )
  );
}

/**
 * Hộp thoại có form.
 * fields: [{name,label,type:'text'|'number'|'email'|'select'|'textarea'|'checkbox', options:[{value,label}], value, required, readonly}]
 * onSubmit(values) -> Promise; nếu ném lỗi thì hiện lỗi trong hộp thoại, thành công thì đóng.
 */
export function formModal({ title, fields, submitText = 'Lưu', onSubmit }) {
  const inputs = {};
  const err = h('div', { class: 'err' });
  const close = () => overlay.remove();

  const rows = fields.map(f => {
    let input;
    if (f.type === 'select') {
      input = h('select', { name: f.name }, f.options.map(o => h('option', { value: o.value }, o.label)));
    } else if (f.type === 'textarea') {
      input = h('textarea', { name: f.name, rows: 3 });
    } else {
      input = h('input', { name: f.name, type: f.type || 'text', step: f.step || 'any' });
    }
    if (f.required) input.required = true;
    if (f.readonly) input.readOnly = true;
    if (f.value !== undefined) {
      if (f.type === 'checkbox') input.checked = !!f.value; else input.value = f.value;
    }
    inputs[f.name] = input;
    if (f.type === 'checkbox') {
      input.style.width = 'auto';
      return h('label', {}, input, ' ', f.label);
    }
    return h('label', {}, h('span', {}, f.label), input);
  });

  const submitBtn = h('button', { type: 'submit' }, submitText);
  const form = h('form', { class: 'form' }, rows, err,
    h('div', { class: 'actions' },
      h('button', { type: 'button', class: 'secondary', onclick: close }, 'Hủy'),
      submitBtn));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const values = {};
    fields.forEach(f => {
      const el = inputs[f.name];
      values[f.name] = f.type === 'checkbox' ? el.checked : f.type === 'number' ? el.value : el.value.trim();
    });
    submitBtn.disabled = true;
    err.textContent = '';
    try {
      await onSubmit(values);
      close();
    } catch (ex) {
      err.textContent = ex.message;
      submitBtn.disabled = false;
    }
  });

  const overlay = h('div', { class: 'overlay' }, h('div', { class: 'modal' }, h('h3', {}, title), form));
  document.body.append(overlay);
  const first = form.querySelector('input:not([readonly]),select,textarea');
  if (first) first.focus();
}

export function confirmBox(message) {
  return Promise.resolve(window.confirm(message));
}
