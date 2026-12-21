(() => {
  'use strict';

  const KEY = 'nakup.items.v1';
  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  const summary = document.getElementById('summary');
  const form = document.getElementById('addForm');
  const input = document.getElementById('newItem');
  const preview = document.getElementById('preview');
  const clearDoneBtn = document.getElementById('clearDone');
  const footer = document.querySelector('.bottom');

  let items = load();
  let busy = false; // probíhá animace přesunu

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(items)); }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const vibrate = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

  // ---------- vykreslení ----------
  const CHECK_SVG = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const HANDLE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></svg>';

  function makeLi(it) {
    const li = document.createElement('li');
    li.className = 'item' + (it.done ? ' done' : '');
    li.dataset.id = it.id;
    li.innerHTML =
      '<div class="swipe-bg"><span>🗑️ Smazat</span><span>Smazat 🗑️</span></div>' +
      '<div class="card">' +
        '<button class="check" type="button" aria-label="Nakoupeno">' + CHECK_SVG + '</button>' +
        '<span class="emoji"></span><span class="name"></span>' +
        '<button class="del" type="button" aria-label="Smazat">✕</button>' +
        '<span class="handle" aria-label="Přetáhnout">' + HANDLE_SVG + '</span>' +
      '</div>';
    li.querySelector('.emoji').textContent = iconFor(it.name);
    li.querySelector('.name').textContent = it.name;
    return li;
  }

  function render(opts = {}) {
    list.replaceChildren(...items.map(makeLi));
    if (opts.newIds) opts.newIds.forEach(id => liById(id)?.classList.add('new'));
    const done = items.filter(i => i.done).length;
    empty.hidden = items.length > 0;
    clearDoneBtn.hidden = done === 0;
    clearDoneBtn.textContent = `Smazat nakoupené (${done})`;
    summary.textContent = items.length
      ? `${plural(items.length - done, 'zbývá položka', 'zbývají položky', 'zbývá položek')}` + (done ? ` · ${done} nakoupeno` : '')
      : 'Nic nechybí 🎉';
  }
  function plural(n, one, few, many) {
    const w = n === 1 ? one : (n >= 2 && n <= 4 ? few : many);
    const [verb, ...rest] = w.split(' ');
    return `${verb[0].toUpperCase() + verb.slice(1)} ${n} ${rest.join(' ')}`;
  }
  const liById = (id) => list.querySelector(`.item[data-id="${CSS.escape(id)}"]`);
  const indexById = (id) => items.findIndex(i => i.id === id);

  // ---------- přidávání ----------
  input.addEventListener('input', () => {
    const last = input.value.split(',').pop();
    preview.textContent = iconFor(last);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const names = input.value.split(',').map(s => s.trim()).filter(Boolean);
    if (!names.length) { input.focus(); return; }
    const newIds = [];
    let dupe = null;
    for (const raw of names) {
      const name = raw.charAt(0).toUpperCase() + raw.slice(1);
      const existing = items.find(i => normalizeText(i.name) === normalizeText(name));
      if (existing) {
        if (existing.done) { existing.done = false; newIds.push(existing.id); }
        else dupe = existing;
        continue;
      }
      const it = { id: uid(), name, done: false };
      items.push(it);
      newIds.push(it.id);
    }
    save();
    render({ newIds });
    input.value = '';
    preview.textContent = DEFAULT_ICON;
    if (dupe) {
      const li = liById(dupe.id);
      li?.classList.add('flash');
      li?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      if (!newIds.length) toast(`„${dupe.name}“ už na seznamu je`);
    } else if (newIds.length) {
      liById(newIds[newIds.length - 1])?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    input.focus();
  });

  // ---------- kliknutí: odškrtnout / smazat ----------
  let suppressClick = false;
  list.addEventListener('click', (e) => {
    if (suppressClick || busy) { suppressClick = false; return; }
    const li = e.target.closest('.item');
    if (!li || e.target.closest('.handle')) return;
    const id = li.dataset.id;
    if (e.target.closest('.del')) { removeWithAnimation(li); return; }
    const it = items[indexById(id)];
    if (!it) return;
    it.done = !it.done;
    li.classList.toggle('done', it.done);
    if (it.done) vibrate(10);
    save();
    render();
  });

  function removeWithAnimation(li, dir = 0) {
    const id = li.dataset.id;
    const card = li.querySelector('.card');
    li.style.height = li.offsetHeight + 'px';
    if (dir) {
      card.style.transition = 'transform .2s ease';
      card.style.transform = `translateX(${dir * 110}%)`;
    }
    requestAnimationFrame(() => {
      li.classList.add('leaving');
      li.style.height = '0px';
      li.style.marginBottom = `calc(-1 * var(--gap))`;
    });
    setTimeout(() => removeItems([id]), 330);
  }

  function removeItems(ids) {
    const removed = [];
    ids.forEach(id => {
      const idx = indexById(id);
      if (idx >= 0) removed.push({ item: items[idx], idx });
    });
    items = items.filter(i => !ids.includes(i.id));
    save();
    render();
    if (!removed.length) return;
    const text = removed.length === 1 ? `Smazáno: ${removed[0].item.name}` : `Smazáno položek: ${removed.length}`;
    toast(text, () => {
      removed.sort((a, b) => a.idx - b.idx).forEach(r => items.splice(Math.min(r.idx, items.length), 0, r.item));
      save();
      render({ newIds: removed.map(r => r.item.id) });
    });
    vibrate(15);
  }

  clearDoneBtn.addEventListener('click', () => {
    const ids = items.filter(i => i.done).map(i => i.id);
    ids.forEach(id => { const li = liById(id); if (li) { li.style.height = li.offsetHeight + 'px'; requestAnimationFrame(() => { li.classList.add('leaving'); li.style.height = '0px'; li.style.marginBottom = 'calc(-1 * var(--gap))'; }); } });
    setTimeout(() => removeItems(ids), 330);
  });

  // ---------- gesta: táhnutí do strany = smazat, úchyt = přesun ----------
  list.addEventListener('pointerdown', (e) => {
    if (busy || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const li = e.target.closest('.item');
    if (!li) return;
    const handle = e.target.closest('.handle');
    if (handle) startDrag(e, li, handle);
    else if (!e.target.closest('button')) startSwipe(e, li);
  });

  // --- swipe ---
  function startSwipe(e, li) {
    const card = li.querySelector('.card');
    const sx = e.clientX, sy = e.clientY, pid = e.pointerId;
    let dx = 0, active = false, cancelled = false;

    const move = (ev) => {
      if (ev.pointerId !== pid || cancelled) return;
      dx = ev.clientX - sx;
      const dy = ev.clientY - sy;
      if (!active) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { cancelled = true; return cleanup(); }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          active = true;
          try { card.setPointerCapture(pid); } catch {}
          li.classList.add('swiping');
        } else return;
      }
      card.style.transition = 'none';
      card.style.transform = `translateX(${dx}px)`;
      li.querySelector('.swipe-bg').style.justifyContent = dx > 0 ? 'flex-start' : 'flex-end';
      li.querySelector('.swipe-bg').style.opacity = Math.min(1, Math.abs(dx) / 80);
    };
    const up = (ev) => {
      if (ev.pointerId !== pid) return;
      cleanup();
      if (!active) return;
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 50);
      const limit = Math.min(120, card.offsetWidth * 0.35);
      if (ev.type === 'pointerup' && Math.abs(dx) > limit) {
        removeWithAnimation(li, Math.sign(dx));
      } else {
        card.style.transition = 'transform .2s ease';
        card.style.transform = '';
        setTimeout(() => li.classList.remove('swiping'), 200);
      }
    };
    function cleanup() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    }
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  // --- přesun přetažením ---
  let drag = null;
  function startDrag(e, li, handle) {
    e.preventDefault();
    const els = [...list.querySelectorAll('.item')];
    const idx = els.indexOf(li);
    const sy = window.scrollY;
    const rects = els.map(el => el.getBoundingClientRect());
    const mids = rects.map(r => r.top + sy + r.height / 2);
    const gap = els.length > 1 ? (idx < els.length - 1 ? rects[idx + 1].top - rects[idx].bottom : rects[idx].top - rects[idx - 1].bottom) : 10;
    drag = {
      li, els, idx, target: idx, mids,
      step: rects[idx].height + gap,
      startPageY: e.clientY + sy,
      clientY: e.clientY,
      pid: e.pointerId, handle, raf: 0,
    };
    try { handle.setPointerCapture(e.pointerId); } catch {}
    list.classList.add('sorting');
    li.classList.add('dragging');
    vibrate(20);
    handle.addEventListener('pointermove', onDragMove);
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    drag.raf = requestAnimationFrame(autoScroll);
  }
  function onDragMove(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    drag.clientY = e.clientY;
    updateDrag();
  }
  function updateDrag() {
    const d = drag;
    const dy = d.clientY + window.scrollY - d.startPageY;
    d.li.style.transform = `translateY(${dy}px)`;
    const center = d.mids[d.idx] + dy;
    let t = d.idx;
    for (let j = 0; j < d.idx; j++) if (center < d.mids[j]) { t = j; break; }
    if (t === d.idx) for (let j = d.els.length - 1; j > d.idx; j--) if (center > d.mids[j]) { t = j; break; }
    if (t !== d.target) vibrate(5);
    d.target = t;
    d.els.forEach((el, j) => {
      if (j === d.idx) return;
      let s = 0;
      if (d.idx < j && j <= t) s = -d.step;
      else if (t <= j && j < d.idx) s = d.step;
      el.style.transform = s ? `translateY(${s}px)` : '';
    });
  }
  function autoScroll() {
    if (!drag) return;
    const y = drag.clientY;
    const topEdge = document.querySelector('.top').getBoundingClientRect().bottom + 50;
    const bottomEdge = footer.getBoundingClientRect().top + 20;
    let v = 0;
    if (y < topEdge) v = -Math.min(18, (topEdge - y) / 4 + 2);
    else if (y > bottomEdge) v = Math.min(18, (y - bottomEdge) / 4 + 2);
    if (v) {
      const before = window.scrollY;
      window.scrollBy(0, v);
      if (window.scrollY !== before) updateDrag();
    }
    drag.raf = requestAnimationFrame(autoScroll);
  }
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.pid) return;
    const d = drag;
    drag = null;
    cancelAnimationFrame(d.raf);
    d.handle.removeEventListener('pointermove', onDragMove);
    d.handle.removeEventListener('pointerup', endDrag);
    d.handle.removeEventListener('pointercancel', endDrag);
    busy = true;
    // doklouznutí na cílové místo
    d.li.style.transition = 'transform .15s ease';
    d.li.style.transform = `translateY(${(d.target - d.idx) * d.step}px)`;
    d.li.classList.remove('dragging');
    setTimeout(() => {
      if (d.target !== d.idx) {
        const [moved] = items.splice(d.idx, 1);
        items.splice(d.target, 0, moved);
        save();
      }
      list.classList.remove('sorting');
      render();
      busy = false;
    }, 160);
  }

  // ---------- toast s "Zpět" ----------
  const toastEl = document.getElementById('toast');
  const toastText = document.getElementById('toastText');
  const toastBtn = document.getElementById('toastBtn');
  let toastTimer = 0, undoFn = null;
  function toast(text, undo) {
    toastText.textContent = text;
    undoFn = undo || null;
    toastBtn.hidden = !undo;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('show'); undoFn = null; }, undo ? 4500 : 2200);
  }
  toastBtn.addEventListener('click', () => {
    const fn = undoFn; undoFn = null;
    toastEl.classList.remove('show');
    fn && fn();
  });

  // synchronizace mezi okny
  window.addEventListener('storage', (e) => { if (e.key === KEY) { items = load(); render(); } });

  render();

  // ---------- offline režim ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
