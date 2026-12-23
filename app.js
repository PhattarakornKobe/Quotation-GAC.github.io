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

  /* ---------- คำนวณดาวน์ / ค่างวด ---------- */
  const MONTHS = [48, 60, 72, 84];
  const VAT = 1.07;
  let includeVat = !!CONFIG.includeVat;
  const hasNum = el => /\d/.test(el.textContent);
  // ไม่เขียนทับช่องที่กำลังพิมพ์อยู่
  const put = (el, text) => { if (el !== document.activeElement) el.textContent = text; };
  // คืนช่องทั้ง 10 ของแถวผ่อน: [ดาวน์%, เงินดาวน์, ดอก48, งวด48, ...]
  const instCells = row => [...row.cells].map(td => $('[data-e]', td) || td);

  function carPrice() {
    const first = $('[data-list=items] [data-row] [data-money]');
    return first ? num(first.textContent) : 0;   // แถวแรกของตารางรายการ = ราคารถ
  }

  function recalcInst() {
    const price = carPrice();
    $$('[data-list=inst] [data-row]').forEach(r => {
      const c = instCells(r);
      const [pct, down] = c;
      let downAmt;
      if (r.dataset.base === 'amt') {          // พิมพ์เงินดาวน์เอง → คิด % ให้
        downAmt = num(down.textContent);
        put(pct, price ? +(downAmt / price * 100).toFixed(2) + '%' : '0%');
      } else {                                 // พิมพ์ % → คิดเงินดาวน์ให้
        downAmt = Math.round(price * num(pct.textContent) / 100);
        put(down, comma(downAmt));
      }
      const loan = Math.max(price - downAmt, 0);   // ยอดจัดไฟแนนซ์
      MONTHS.forEach((m, k) => {
        const rate = c[2 + k * 2], pay = c[3 + k * 2];
        pay.contentEditable = 'false';
        if (!hasNum(rate) || !loan) { pay.textContent = '-'; return; }
        const interest = loan * num(rate.textContent) / 100 * (m / 12);
        let month = (loan + interest) / m;
        if (includeVat) month *= VAT;
        pay.textContent = comma(Math.ceil(month - 1e-6));   // ปัดขึ้นเป็นบาทเต็ม
      });
    });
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
    recalcInst();
  }

  /* ---------- เพิ่ม / ลบแถว ---------- */
  const templates = {};
  function resetRow(row) {
    $$('[data-new]', row).forEach(el => { el.textContent = el.dataset.new; });
    delete row.dataset.base;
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
    const row = e.target.closest('[data-list=inst] [data-row]');
    if (row) {
      const col = e.target.closest('td').cellIndex;
      if (col === 0) row.dataset.base = 'pct';
      if (col === 1) row.dataset.base = 'amt';
      recalc();
    } else if (e.target.closest('[data-money],[data-qty],[data-num]')) recalc();
  });
  page.addEventListener('focusout', e => {
    // ช่อง % ดาวน์ และดอกเบี้ย: เติมเครื่องหมาย % ให้อัตโนมัติ
    const td = e.target.closest('[data-list=inst] td');
    if (td && (td.cellIndex === 0 || (td.cellIndex >= 2 && td.cellIndex % 2 === 0))) {
      const box = e.target.closest('[data-e]');
      if (box) {
        box.textContent = hasNum(box) ? num(box.textContent) + '%' : (td.cellIndex ? '-' : '0%');
        recalc();
      }
      return;
    }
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
  // ตัวเลือกคิด VAT 7% ในค่างวด
  const vat = document.createElement('label');
  vat.innerHTML = '<input type="checkbox"> ค่างวดรวม VAT 7%';
  $('input', vat).checked = includeVat;
  $('input', vat).addEventListener('change', e => { includeVat = e.target.checked; recalc(); });
  $('#printBtn').before(vat);
  $('#printBtn').addEventListener('click', () => window.print());
})();
