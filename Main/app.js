/* ใช้ค่าจาก config.js (CONFIG) — ไม่ต้องแก้ไฟล์นี้เพื่อเปลี่ยนรูป/สี */
(() => {
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = $('#page');

  const num   = t => Number(String(t).replace(/[^0-9.]/g, '')) || 0;
  const comma = n => n.toLocaleString('en-US');
  const money = n => comma(n) + CONFIG.currencySuffix;

  /* ---------- ทำให้ข้อความแก้ไขได้ ---------- */
  function makeEditable(root) {
    $$('[data-e]', root).forEach(el => {
      try { el.contentEditable = 'plaintext-only'; } catch (_) {}
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.spellcheck = false;
    });
  }

  /* ---------- รูป (โลโก้ / รถ) ---------- */
  function setImg(img, src, alt) {
    img.classList.remove('missing');
    img.alt = alt;
    img.onerror = () => { img.classList.add('missing'); img.alt = 'ไม่พบไฟล์: ' + src; };
    img.src = src;
  }

  /* ---------- สีรถ ---------- */
  function renderCars() {
    const box = $('#carPicker');
    Object.entries(CONFIG.cars).forEach(([key, c]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.car = key;
      b.innerHTML = `<i style="background:${c.swatch}"></i>`;
      b.append(c.label);
      box.append(b);
    });
  }
  function setCar(key) {
    const c = CONFIG.cars[key];
    if (!c) return;
    setImg($('#carImg'), c.image, c.label);
    $('#extColor').textContent = c.label;
    $$('#carPicker button').forEach(b => b.setAttribute('aria-pressed', b.dataset.car === key));
  }

  /* ---------- คำนวณ ---------- */
  function recalc() {
    let sum = 0;
    $$('[data-list=items] [data-row]').forEach((r, i) => {
      $('.no', r).textContent = (i + 1) + '.';
      const t = num($('[data-qty]', r).textContent) * num($('[data-money]', r).textContent);
      $('.tot .v', r).textContent = money(t);
      sum += t;
    });
    $$('[data-list=extras] [data-row]').forEach(r => {
      const a = num($('[data-money]', r).textContent);
      $('.tot .v', r).textContent = money(a);
      sum += (r.dataset.sign === '-' ? -1 : 1) * a;
    });
    $('#net').textContent = money(sum);
  }

  /* ---------- เพิ่ม / ลบแถว ---------- */
  const templates = {};
  function resetRow(row) {
    $$('[data-new]', row).forEach(el => { el.textContent = el.dataset.new; });
    if (row.dataset.sign) {
      row.dataset.sign = '+';
      const s = $('.sign', row);
      if (s) s.textContent = '+';
    }
  }
  $$('[data-list]').forEach(list => {
    const t = list.querySelector('[data-row]:last-child').cloneNode(true);
    resetRow(t);
    templates[list.dataset.list] = t;
  });

  page.addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const name = add.dataset.add;
      const row = templates[name].cloneNode(true);
      $(`[data-list=${name}]`).append(row);
      makeEditable(row);
      recalc();
      const first = $('[data-e]', row);
      if (first) first.focus();
      return;
    }
    if (e.target.closest('.del')) {
      e.target.closest('[data-row]').remove();
      recalc();
      return;
    }
    const sign = e.target.closest('.sign');
    if (sign) {
      const row = sign.closest('[data-row]');
      row.dataset.sign = row.dataset.sign === '-' ? '+' : '-';
      sign.textContent = row.dataset.sign === '-' ? '−' : '+';
      recalc();
    }
  });

  /* ---------- การพิมพ์ในช่อง ---------- */
  page.addEventListener('input', e => {
    if (e.target.closest('[data-money],[data-qty],[data-num]')) recalc();
  });
  page.addEventListener('focusout', e => {
    const el = e.target.closest('[data-money],[data-num]');
    if (!el) return;
    const t = el.textContent.trim();
    if (el.hasAttribute('data-money')) el.textContent = money(num(t));
    else if (t !== '' && t !== '-') el.textContent = comma(num(t));
    recalc();
  });
  page.addEventListener('keydown', e => {
    const el = e.target.closest('[data-e]');
    if (el && e.key === 'Enter' && !el.hasAttribute('data-multi')) {
      e.preventDefault();
      el.blur();
    }
  });
  page.addEventListener('paste', e => {
    if (!e.target.closest('[data-e]')) return;
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });

  /* ---------- เริ่มทำงาน ---------- */
  setImg($('#logo'), CONFIG.logo, 'M18 Mobility');
  renderCars();
  setCar(CONFIG.defaultCar);
  makeEditable(page);
  recalc();
  $('#carPicker').addEventListener('click', e => {
    const b = e.target.closest('[data-car]');
    if (b) setCar(b.dataset.car);
  });
  $('#printBtn').addEventListener('click', () => window.print());
})();
