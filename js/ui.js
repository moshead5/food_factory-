/* 푸드 팩토리 - 화면/입력/연출 */
(function () {
  'use strict';
  const FF = window.FF, ART = window.ART;
  const SAVE_KEY = 'foodFactorySave_v1';
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ico = (key, cls) => `<span class="ico${cls ? ' ' + cls : ''}">${ART.get(key)}</span>`;
  const STAR = () => ico('star', 'inl');

  // ───────────── 숫자 포맷 (한국식 단위) ─────────────
  const KUNITS = ['', '만', '억', '조', '경', '해', '자', '양', '구', '간', '정', '재', '극', '항하사', '아승기', '나유타', '불가사의', '무량대수'];
  function fmt(n) {
    if (!isFinite(n)) return '∞';
    if (n < 0) return '-' + fmt(-n);
    if (n < 10) return (Math.round(n * 10) / 10).toString();
    if (n < 1e4) return Math.floor(n).toLocaleString('ko-KR');
    let e = Math.floor(Math.log10(n) / 4);
    if (e >= KUNITS.length) return n.toExponential(2);
    let v = n / Math.pow(10, e * 4);
    if (v >= 9999.995) { e++; v /= 1e4; if (e >= KUNITS.length) return n.toExponential(2); }
    const s = v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v).toLocaleString('ko-KR');
    return s + KUNITS[e];
  }
  const won = (n) => '₩' + fmt(n);
  function fmtTime(sec) {
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    if (h) return h + '시간 ' + m + '분';
    if (m) return m + '분 ' + s + '초';
    return s + '초';
  }

  // ───────────── 저장 ─────────────
  let st;
  function save() {
    st.lastSave = Date.now();
    const o = Object.assign({}, st); delete o._cps;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { /* 저장 공간 없음 */ }
  }
  function load() {
    try { const raw = localStorage.getItem(SAVE_KEY); if (raw) return FF.migrate(JSON.parse(raw)); } catch (e) { /* 손상된 세이브 */ }
    return FF.newState();
  }
  const encodeSave = () => { const o = Object.assign({}, st); delete o._cps; return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); };
  const decodeSave = (s) => FF.migrate(JSON.parse(decodeURIComponent(escape(atob(s.trim())))));

  // ───────────── 사운드 ─────────────
  let actx = null;
  function beep(freq, dur, type, vol, slide) {
    if (!st.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(vol || 0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(t + dur);
    } catch (e) { /* 오디오 미지원 */ }
  }
  const seq = (notes, gap, type, vol) => notes.forEach((f, i) => setTimeout(() => beep(f, 0.14, type || 'triangle', vol || 0.05), i * gap));
  const sfx = {
    tap: (c) => beep(420 + Math.min(c, 60) * 9 + Math.random() * 40, 0.07, 'triangle', 0.045),
    crit: () => { beep(300, 0.25, 'sawtooth', 0.05, 1200); seq([1046, 1318, 1568], 50, 'square', 0.03); },
    buy: () => seq([660, 990], 70, 'square', 0.03),
    vip: () => seq([660, 880, 1100, 1320], 70),
    ach: () => seq([784, 988, 1175], 90, 'sine', 0.06),
    fever: () => { beep(200, 0.5, 'sawtooth', 0.06, 900); seq([523, 659, 784, 1046, 1318], 80, 'square', 0.04); },
    tip: () => seq([988, 1318], 60, 'sine', 0.05),
    fanfare: () => seq([523, 659, 784, 1046, 784, 1046, 1318], 110, 'square', 0.04),
  };
  const vibrate = (ms) => { if (st.settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* */ } };

  // ───────────── 캔버스 이펙트 ─────────────
  const cv = $('fxCanvas'), cx = cv.getContext('2d');
  let parts = [], DPR = 1;
  function resizeCanvas() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * DPR; cv.height = innerHeight * DPR;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  }
  resizeCanvas(); addEventListener('resize', resizeCanvas);
  const CONF_COLORS = ['#ff7a5c', '#f6c343', '#4aa3df', '#6cc070', '#b57edc', '#ff9fc2'];
  function addPart(p) { if (parts.length < 380) parts.push(p); }
  function burst(x, y, key, n, opt) {
    opt = opt || {};
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (opt.speed || 260) * (0.4 + Math.random() * 0.8);
      addPart({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opt.up || 160), g: opt.g == null ? 700 : opt.g,
        life: 0, max: (opt.life || 0.9) * (0.7 + Math.random() * 0.6), size: (opt.size || 26) * (0.7 + Math.random() * 0.6),
        img: ART.image(key), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
    }
  }
  function confetti(x, y, n, spread) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * (spread || 2.4), sp = 300 + Math.random() * 500;
      addPart({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 500, drag: 1.6, life: 0, max: 1.6 + Math.random() * 1.2,
        w: 6 + Math.random() * 6, h: 10 + Math.random() * 8, color: CONF_COLORS[i % CONF_COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16, conf: true });
    }
  }
  function rainConfetti(n) {
    for (let i = 0; i < n; i++) addPart({ x: Math.random() * innerWidth, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 160, g: 60,
      life: 0, max: 3 + Math.random() * 1.5, w: 7 + Math.random() * 6, h: 11 + Math.random() * 8, color: CONF_COLORS[i % CONF_COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, conf: true });
  }
  function flyCoins(x, y, n, key) {
    const r = $('money').getBoundingClientRect();
    const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      addPart({ fly: true, sx: x + (Math.random() - 0.5) * 40, sy: y + (Math.random() - 0.5) * 30, cx: x + (Math.random() - 0.5) * 220, cy: Math.min(y, ty) - 40 - Math.random() * 80,
        tx, ty, life: -i * 0.05, max: 0.7 + Math.random() * 0.2, size: 24, img: ART.image(key || 'coin'), rot: 0, vr: 0 });
    }
  }
  function ring(x, y, color, maxR) { addPart({ ring: true, x, y, life: 0, max: 0.45, color: color || '#fff', r: maxR || 90 }); }
  let lastFrame = performance.now();
  function renderFx(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    cx.clearRect(0, 0, innerWidth, innerHeight);
    cx.imageSmoothingEnabled = false;
    let bump = false;
    parts = parts.filter((p) => {
      p.life += dt;
      if (p.life < 0) return true;
      const k = p.life / p.max;
      if (k >= 1) { if (p.fly) bump = true; return false; }
      cx.save();
      if (p.fly) {
        const t = k * k, u = 1 - t;
        const x = u * u * p.sx + 2 * u * t * p.cx + t * t * p.tx, y = u * u * p.sy + 2 * u * t * p.cy + t * t * p.ty;
        const s = p.size * (1 - k * 0.4);
        if (p.img.complete) cx.drawImage(p.img, x - s / 2, y - s / 2, s, s);
      } else if (p.ring) {
        cx.globalAlpha = 1 - k; cx.strokeStyle = p.color; cx.lineWidth = 6 * (1 - k) + 1;
        cx.beginPath(); cx.arc(p.x, p.y, p.r * (0.3 + k), 0, Math.PI * 2); cx.stroke();
      } else {
        if (p.drag) { p.vx -= p.vx * p.drag * dt; p.vy -= p.vy * p.drag * dt * 0.5; }
        p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        cx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        cx.translate(p.x, p.y); cx.rotate(p.rot);
        if (p.conf) { cx.fillStyle = p.color; cx.scale(1, Math.cos(p.life * 8)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        else if (p.img.complete) cx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      cx.restore();
      return true;
    });
    if (bump) { const m = $('money'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump'); }
    requestAnimationFrame(renderFx);
  }
  requestAnimationFrame(renderFx);

  function floatText(x, y, text, cls) {
    const f = el('div', 'float ' + (cls || ''), text);
    f.style.left = x + 'px'; f.style.top = y + 'px';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 1000);
  }
  function shake(strong) {
    const a = $('app'); a.classList.remove('shake', 'shake2'); void a.offsetWidth; a.classList.add(strong ? 'shake2' : 'shake');
  }
  function banner(art, title, sub, cls) {
    const b = $('banner');
    b.className = 'show ' + (cls || '');
    b.innerHTML = `<div class="bnBox"><div class="bnArt">${ART.get(art)}</div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>`;
    clearTimeout(b._t); b._t = setTimeout(() => (b.className = ''), 2300);
  }

  // ───────────── 토스트 & 모달 ─────────────
  function toast(icon, title, sub) {
    const t = el('div', 'toast', `${ico(icon, 'ti')}<div>${title}${sub ? `<small>${sub}</small>` : ''}</div>`);
    $('toasts').appendChild(t);
    while ($('toasts').children.length > (innerWidth < 900 ? 2 : 4)) $('toasts').firstChild.remove();
    setTimeout(() => t.remove(), 3300);
  }
  function modal(title, body, buttons, art) {
    $('modalTitle').innerHTML = (art ? ico(art, 'mt') : '') + title;
    $('modalBody').innerHTML = body;
    const box = $('modalBtns'); box.innerHTML = '';
    (buttons || [{ text: '확인' }]).forEach((b) => {
      const btn = el('button', 'btn ' + (b.cls || ''), b.text);
      btn.onclick = () => { if (b.fn && b.fn() === false) return; $('modal').classList.add('hidden'); };
      box.appendChild(btn);
    });
    $('modal').classList.remove('hidden');
  }

  // ───────────── 탭 / 콤보 / 피버 / 대박 ─────────────
  let combo = 0, lastTap = 0, fxCount = 0;
  setInterval(() => (fxCount = 0), 200);
  const comboMult = () => 1 + Math.min(combo, 200) * 0.005;
  function onDishPress(ev) {
    if (ev.preventDefault) ev.preventDefault();
    const now = performance.now();
    combo = now - lastTap < 650 ? combo + 1 : 1;
    lastTap = now;
    st.comboPeak = Math.max(st.comboPeak, combo); st.bestCombo = Math.max(st.bestCombo, combo);
    const fever = FF.inFever(st);
    const crit = Math.random() < (fever ? 0.15 : 0.04);
    const mult = comboMult() * (crit ? 10 : 1);
    const v = FF.doClick(st, mult);
    if (crit) st.crits++;
    const dr = $('dish').getBoundingClientRect();
    const x = ev.clientX || dr.left + dr.width / 2, y = ev.clientY || dr.top + dr.height / 2;
    if (crit) {
      floatText(x, y - 30, '대박! +' + won(v), 'crit');
      burst(x, y, 'star', 10, { speed: 380 }); ring(x, y, '#f6c343', 120); shake(true); sfx.crit(); vibrate([25, 30, 25]);
      flyCoins(x, y, 6);
    } else if (fxCount++ < 5) {
      floatText(x + (Math.random() * 40 - 20), y - 10, '+' + won(v), fever ? 'hot' : '');
      if (Math.random() < 0.5) flyCoins(x, y, 1);
      if (Math.random() < 0.3) burst(x, y, 'recipe:' + (st.recipes - 1), 1, { size: 30 });
      if (fever) burst(x, y, 'fire', 2, { size: 22, g: -200, up: 60, speed: 120, life: 0.6 });
      sfx.tap(combo); vibrate(6);
    }
    ring(dr.left + dr.width / 2, dr.top + dr.height / 2, fever ? '#ff7a2f' : 'rgba(255,255,255,.8)', dr.width * 0.55);
    const d = $('dish'); d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit');
    if (!fever) {
      st.fever = Math.min(1, st.fever + 0.024 + Math.min(combo, 100) * 0.0003);
      if (st.fever >= 1) triggerFever();
    }
    renderCombo();
    $('tapHint').classList.toggle('dim', st.totalClicks > 30);
    renderTop();
  }
  function triggerFever() {
    FF.startFever(st);
    const r = $('scene').getBoundingClientRect();
    banner('fire', '불맛 피버!', '10초 동안 탭 ×5 · 생산 ×2', 'hot');
    confetti(r.left + r.width / 2, r.top + r.height * 0.6, 40);
    burst(r.left + r.width / 2, r.top + r.height * 0.55, 'fire', 14, { speed: 420 });
    shake(true); sfx.fever(); vibrate([40, 40, 40]);
  }
  function renderCombo() {
    const c = $('combo');
    if (combo >= 5) {
      c.innerHTML = `<b>${combo}</b> 콤보 <small>×${comboMult().toFixed(2)}</small>`;
      c.className = 'on' + (combo >= 100 ? ' c3' : combo >= 50 ? ' c2' : combo >= 20 ? ' c1' : '');
      c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
    }
  }

  // ───────────── 도트 캐릭터 정수 배율 ─────────────
  // 도트 그림을 1.2배·1.6배처럼 어중간하게 늘리면 픽셀 크기가 들쭉날쭉해져 깨져 보임.
  // 기기 픽셀 기준으로 1·2·3배처럼 정수 배율로만 그려서 모든 점이 같은 크기가 되게 함.
  const PX_REF = 48; // 가게 화면 캐릭터는 원본 48px을 기준으로 같은 배율을 씀
  const PX_SEL = '.cust img.art-img, #crew img.art-img, #staffList .ic img.art-img';
  function pixelFit(img) {
    const box = img.parentElement;
    if (!img.naturalWidth || !box) return;
    const bh = box.clientHeight;
    if (!bh) return;
    const d = window.devicePixelRatio || 1;
    const k = img.closest('#staffList')
      ? Math.max(1, Math.floor(bh * d / Math.max(img.naturalWidth, img.naturalHeight) + 0.3))
      : Math.max(1, Math.round(bh * d / PX_REF));
    img.style.width = img.naturalWidth * k / d + 'px';
    img.style.height = img.naturalHeight * k / d + 'px';
  }
  function pixelFitAll() { document.querySelectorAll(PX_SEL).forEach(pixelFit); }
  document.addEventListener('load', (e) => { const t = e.target; if (t.matches && t.matches(PX_SEL)) pixelFit(t); }, true);
  window.addEventListener('resize', pixelFitAll);

  // ───────────── 가게 화면의 직원 ─────────────
  // 고용한 직원 중 상위 직급부터 카운터 뒤에 세움 (모바일 4명, 데스크톱 6명)
  let crewKey = '';
  function renderCrew() {
    const max = window.innerWidth >= 900 ? 6 : 4;
    const ids = [];
    for (let i = FF.STAFF.length - 1; i >= 0 && ids.length < max; i--) if (st.staff[i] > 0) ids.push(i);
    const key = ids.join(',') + '|' + max;
    if (key === crewKey) return;
    const prev = new Set(crewKey.split('|')[0].split(',').filter(Boolean).map(Number));
    crewKey = key;
    const L = $('crew').querySelector('.l'), R = $('crew').querySelector('.r');
    L.innerHTML = ''; R.innerHTML = '';
    ids.forEach((i, n) => {
      const s = FF.STAFF[i];
      const w = el('div', 'cw' + (crewKey && !prev.has(i) && prev.size ? ' new' : ''), ART.get(s.icon));
      w.title = s.name + ' ' + st.staff[i] + '명';
      w.style.animationDelay = (n * 0.37) % 1.5 + 's';
      (n % 2 ? R : L)[n % 2 ? 'appendChild' : 'prepend'](w);
    });
  }

  // ───────────── 손님 ─────────────
  // 가게 단계별 도트 배경 (Gemini) — 12단계를 8장으로 나눠 씀
  const SCENE_BG = ['tent', 'bunsik', 'bunsik', 'family', 'family', 'fine', 'fine', 'michelin', 'michelin', 'city', 'space', 'dimension'];
  let custTimer = 0;
  function spawnCustomer() {
    const box = $('customers');
    if (box.children.length > 6) return;
    const tier = FF.tierIndex(st);
    const c = el('button', 'cust', ART.randomCustomer(tier));
    c.setAttribute('aria-label', '손님');
    box.appendChild(c);
    const W = box.clientWidth;
    const stop = W * (0.12 + Math.random() * 0.76);
    const fromRight = Math.random() < 0.5;
    const start = fromRight ? W + 30 : -90, end = fromRight ? -90 : W + 30;
    const flip = fromRight ? '' : ' scaleX(-1)';
    const walk1 = Math.abs(start - stop) * 5.5, wait = 2600, walk2 = Math.abs(end - stop) * 5.5;
    const total = walk1 + wait + walk2;
    c.animate([
      { transform: `translateX(${start}px)${flip}`, offset: 0 },
      { transform: `translateX(${stop}px)${flip}`, offset: walk1 / total },
      { transform: `translateX(${stop}px)${flip}`, offset: (walk1 + wait) / total },
      { transform: `translateX(${end}px)${flip}`, offset: 1 },
    ], { duration: total, easing: 'linear', fill: 'forwards' });
    let tipped = false;
    c.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (tipped) return;
      tipped = true;
      const v = FF.giveTip(st);
      floatText(ev.clientX, ev.clientY - 30, '팁 +' + won(v), 'tip');
      burst(ev.clientX, ev.clientY, 'heart', 6, { size: 22, speed: 200 });
      flyCoins(ev.clientX, ev.clientY, 3);
      sfx.tip(); vibrate(12);
      c.classList.add('happy');
      renderTop();
    });
    setTimeout(() => {
      if (!c.isConnected) return;
      c.classList.add('waiting');
      const b = el('span', 'bubble', ART.get('recipe:' + (st.recipes - 1)));
      c.appendChild(b);
      setTimeout(() => { b.remove(); c.classList.remove('waiting'); }, wait);
    }, walk1);
    setTimeout(() => c.remove(), total);
  }

  // ───────────── VIP 손님 ─────────────
  let vipEl = null;
  function spawnVip() {
    if (vipEl) return;
    const scene = $('scene');
    const W = scene.clientWidth, H = scene.clientHeight;
    vipEl = el('button', 'vip', ART.vipCustomer() + '<em>VIP</em>');
    vipEl.setAttribute('aria-label', 'VIP 손님');
    vipEl.style.left = (20 + Math.random() * Math.max(10, W - 120)) + 'px';
    vipEl.style.top = (70 + Math.random() * Math.max(10, H - 190)) + 'px';
    const me = vipEl;
    me.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (vipEl !== me) return;
      const eff = FF.rollVip();
      const v = FF.applyVip(st, eff);
      burst(ev.clientX, ev.clientY, 'star', 14, { speed: 420 }); ring(ev.clientX, ev.clientY, '#f6c343', 140);
      confetti(ev.clientX, ev.clientY, 30, 6.28);
      flyCoins(ev.clientX, ev.clientY, 10);
      banner('ticket', eff.name, eff.id === 'tip' ? '+' + won(v) : eff.desc + ' · ' + Math.round(eff.dur * FF.vipDurMult(st)) + '초', 'gold');
      sfx.vip(); vibrate([20, 40, 20]); shake();
      removeVip(); renderAll();
    });
    $('vipLayer').appendChild(me);
    me._t = setTimeout(removeVip, 13000);
  }
  function removeVip() { if (vipEl) { clearTimeout(vipEl._t); vipEl.remove(); vipEl = null; } }

  // ───────────── 주문서 ─────────────
  let questKey = '';
  function renderQuest() {
    const q = FF.questInfo(st);
    const box = $('quest');
    const key = q.text + q.done + q.chest;
    if (key !== questKey) {
      questKey = key;
      box.innerHTML = `${ico(q.chest ? 'chest' : 'order', 'qi')}<div class="qm"><div class="qt">${q.chest ? '<b>보물 주문</b> ' : ''}${q.text}</div><div class="qbar"><i></i></div><div class="qr"></div></div>`;
      box.className = q.done ? 'done' : '';
    }
    box.querySelector('.qbar i').style.width = (q.prog / q.target * 100) + '%';
    box.querySelector('.qr').innerHTML = q.done ? '<b>탭해서 보상 받기!</b>' : `${fmt(q.prog)} / ${fmt(q.target)} · 보상 ${won(q.reward)}`;
  }
  function claimQuest() {
    const r = $('quest').getBoundingClientRect();
    const info = FF.claimQuest(st);
    if (!info) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    confetti(x, y, 40, 6.28); flyCoins(x, y, 12);
    sfx.fanfare(); vibrate([20, 30, 20]);
    if (info.chest) banner('chest', '황금 보물상자!', '+' + won(info.reward) + ' · 60초 동안 생산 ×3', 'gold');
    else toast('order', '주문 완료! +' + won(info.reward), '다음 주문서가 도착했어요');
    questKey = ''; renderAll();
  }

  // ───────────── 목록 화면 ─────────────
  let curTab = 'staff';
  const staffRows = [];
  function flash(row) { row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash'); }
  function buildStaff() {
    const list = $('staffList'); list.innerHTML = '';
    FF.STAFF.forEach((s, i) => {
      const row = el('div', 'row');
      row.innerHTML = `<div class="ic"><span class="art-slot"></span><span class="cnt">0</span></div>
        <div class="mid"><div class="nm"></div><div class="ds"></div><div class="prog"><i></i></div></div>
        <button class="buy"></button>`;
      const btn = row.querySelector('.buy');
      btn.addEventListener('click', (ev) => {
        const n = st.settings.buy === 'max' ? 'max' : +st.settings.buy;
        const before = st.staff[i];
        if (FF.buyStaff(st, i, n)) {
          sfx.buy(); vibrate(10); flash(row);
          const r = row.querySelector('.ic').getBoundingClientRect();
          burst(r.left + r.width / 2, r.top + r.height / 2, s.icon, 1, { size: 34, speed: 120 });
          if (before === 0) {
            banner(s.icon, s.name + ' 첫 고용!', s.desc);
            confetti(ev.clientX || r.left, ev.clientY || r.top, 30);
          }
          renderAll();
        }
      });
      list.appendChild(row);
      staffRows.push({ row, slot: row.querySelector('.art-slot'), cnt: row.querySelector('.cnt'), nm: row.querySelector('.nm'), ds: row.querySelector('.ds'), prog: row.querySelector('.prog i'), btn, artKey: '' });
    });
  }
  const TIER_STEPS = [0, 1, 5, 25, 50, 100, 150, 200, 250, 300, 350];
  function renderStaff() {
    let shownLocked = false;
    FF.STAFF.forEach((s, i) => {
      const r = staffRows[i];
      const vis = FF.staffVisible(st, i);
      const setArt = (k) => { if (r.artKey !== k) { r.artKey = k; r.slot.innerHTML = ART.get(k); } };
      if (!vis) {
        if (shownLocked) { r.row.style.display = 'none'; return; }
        shownLocked = true;
        r.row.style.display = ''; r.row.className = 'row locked';
        setArt('lock'); r.cnt.textContent = '0';
        r.nm.textContent = '??? (잠김)';
        r.ds.innerHTML = '누적 수익 ' + won(s.base * 0.5) + ' 달성 시 공개';
        r.prog.style.width = Math.min(100, st.runEarned / (s.base * 0.5) * 100) + '%';
        r.btn.className = 'buy'; r.btn.disabled = true; r.btn.innerHTML = won(s.base) + '<small>고용</small>';
        return;
      }
      r.row.style.display = '';
      setArt(s.icon);
      r.nm.textContent = s.name;
      r.cnt.textContent = st.staff[i];
      const unit = FF.staffUnitCps(st, i);
      const next = TIER_STEPS.find((x) => x > st.staff[i]);
      r.ds.innerHTML = `1명당 <b>${won(unit)}/초</b>` + (st.staff[i] ? ` · 합계 ${won(unit * st.staff[i])}/초` : '') +
        `<br>${s.desc}` + (next ? ` · 다음 강화 ${next}명` : '');
      const prev = TIER_STEPS.filter((x) => x <= st.staff[i]).pop();
      r.prog.style.width = next ? ((st.staff[i] - prev) / (next - prev) * 100) + '%' : '100%';
      const n = st.settings.buy === 'max' ? Math.max(1, FF.staffMaxAffordable(st, i)) : +st.settings.buy;
      const cost = FF.staffCost(st, i, n);
      const can = st.money >= cost;
      r.row.classList.toggle('can', can); r.row.classList.remove('locked');
      r.btn.className = 'buy' + (can ? ' on' : '');
      r.btn.disabled = !can;
      r.btn.innerHTML = won(cost) + `<small>고용 ×${n}</small>`;
    });
  }

  let upKey = '';
  function renderUpgrades() {
    const av = FF.availableUpgrades(st);
    const key = av.map((u) => u.id).join(',');
    const list = $('upList');
    if (key !== upKey) {
      upKey = key; list.innerHTML = '';
      if (!av.length) list.appendChild(el('div', 'info', '지금 구매할 수 있는 업그레이드가 없어요. 직원을 더 고용하거나 돈을 모아 보세요!'));
      av.forEach((u) => {
        const row = el('div', 'row');
        row.dataset.id = u.id;
        row.innerHTML = `<div class="ic">${ART.get(u.icon)}${u.type === 'staff' ? '<span class="tag">' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][u.tier] + '</span>' : ''}</div><div class="mid"><div class="nm">${u.name}</div><div class="ds">${u.desc}</div></div><button class="buy"></button>`;
        row.querySelector('.buy').addEventListener('click', () => {
          if (FF.buyUpgrade(st, u.id)) {
            sfx.buy(); vibrate(10);
            const r = row.getBoundingClientRect();
            burst(r.left + 30, r.top + r.height / 2, 'star', 6, { size: 18, speed: 200 });
            toast(u.icon, u.name, u.desc); renderAll();
          }
        });
        list.appendChild(row);
      });
    }
    let affordable = 0;
    list.querySelectorAll('.row[data-id]').forEach((row) => {
      const u = FF.UPG_BY_ID[row.dataset.id];
      const can = st.money >= u.cost;
      if (can) affordable++;
      row.className = 'row' + (can ? ' can' : '');
      const b = row.querySelector('.buy');
      b.className = 'buy' + (can ? ' on' : ''); b.disabled = !can;
      b.innerHTML = won(u.cost) + '<small>구매</small>';
    });
    $('upCount').textContent = `구매 가능 ${affordable} / 공개 ${av.length} · 보유 ${Object.keys(st.ups).length}`;
    $('buyAllUp').disabled = !affordable;
    setBadge('badgeUp', affordable);
  }
  function buyAllUpgrades() {
    let n = 0;
    for (const u of FF.availableUpgrades(st)) if (FF.buyUpgrade(st, u.id)) n++;
    if (n) {
      sfx.fanfare(); toast('wrench', '업그레이드 ' + n + '개 구매!');
      const r = $('buyAllUp').getBoundingClientRect(); confetti(r.left + r.width / 2, r.top, 30);
      renderAll();
    }
  }

  let recKey = -1;
  function renderRecipes() {
    const list = $('recList');
    const g = Math.pow(FF.RECIPE_MULT, st.recipes - 1);
    $('recInfo').innerHTML = `새 메뉴를 개발할 때마다 <b>전체 수익 ×${FF.RECIPE_MULT}</b>. 현재 메뉴 효과 <b>×${fmt(g)}</b> · 개발 ${st.recipes}/${FF.RECIPES.length}`;
    if (recKey !== st.recipes) {
      recKey = st.recipes; list.innerHTML = '';
      FF.RECIPES.forEach((r, i) => {
        if (i > st.recipes + 1) return;
        const row = el('div', 'row');
        if (i < st.recipes) {
          row.className = 'row done';
          row.innerHTML = `<div class="ic">${ART.get(r.icon)}</div><div class="mid"><div class="nm">${r.name}</div><div class="ds">${i === 0 ? '기본 메뉴' : '개발 완료 · 수익 ×' + FF.RECIPE_MULT}</div></div><div class="buy done">${ART.get('check')}</div>`;
        } else if (i === st.recipes) {
          row.id = 'nextRecipe';
          row.innerHTML = `<div class="ic">${ART.get(r.icon)}</div><div class="mid"><div class="nm">${r.name}</div><div class="ds">신메뉴 개발 · 전체 수익 ×${FF.RECIPE_MULT}<br>탭하는 요리가 바뀌어요!</div></div><button class="buy"></button>`;
          row.querySelector('.buy').addEventListener('click', () => {
            if (FF.buyRecipe(st)) {
              sfx.fanfare(); vibrate([15, 30, 15]);
              banner(r.icon, '신메뉴 「' + r.name + '」 출시!', '전체 수익 ×' + FF.RECIPE_MULT);
              const d = $('dish').getBoundingClientRect();
              burst(d.left + d.width / 2, d.top + d.height / 2, r.icon, 10, { size: 34, speed: 380 });
              confetti(d.left + d.width / 2, d.top + d.height / 2, 50, 6.28);
              $('dish').classList.remove('newdish'); void $('dish').offsetWidth; $('dish').classList.add('newdish');
              renderAll();
            }
          });
        } else {
          row.className = 'row locked';
          row.innerHTML = `<div class="ic">${ART.get('lock')}</div><div class="mid"><div class="nm">??? 비밀 레시피</div><div class="ds">이전 메뉴를 먼저 개발하세요</div></div><div class="buy">${won(r.cost)}</div>`;
        }
        list.appendChild(row);
      });
    }
    const nr = $('nextRecipe');
    let can = false;
    if (nr) {
      const c = FF.nextRecipeCost(st); can = st.money >= c;
      nr.className = 'row' + (can ? ' can' : '');
      const b = nr.querySelector('.buy'); b.className = 'buy' + (can ? ' on' : ''); b.disabled = !can;
      b.innerHTML = won(c) + '<small>개발</small>';
    }
    setBadge('badgeRec', can ? '!' : 0);
  }

  let legacyBuilt = false;
  function renderFranchise() {
    const gain = FF.starsGain(st);
    if (!$('btnPrestige')) {
      $('frHead').innerHTML = `<div class="frTop">${ico('store', 'frArt')}<h3>프랜차이즈 확장</h3></div>
      <p>지금까지 번 돈을 바탕으로 새 지점을 내고 처음부터 다시 시작합니다. 받은 <b>별</b>은 영구적으로 남아 수익을 늘려 줘요.</p>
      <p>보유 별 <span class="big">${STAR()}<span id="frStars"></span></span> · 누적 별 <span id="frTotal"></span> (수익 +<span id="frBonus"></span>%)</p>
      <p>지금 확장하면 <b style="color:var(--gold)">+<span id="frGain"></span> 별</b> · 다음 별까지 <span id="frNext"></span></p>
      <p style="opacity:.7">유지: 별, 업적, 누적 기록, 본사 투자, 주문서 · 초기화: 돈, 직원, 업그레이드, 메뉴</p>
      <button class="btn gold" id="btnPrestige"></button>`;
      $('btnPrestige').onclick = confirmPrestige;
    }
    $('frStars').textContent = fmt(st.stars);
    $('frTotal').textContent = fmt(st.starsTotal);
    $('frBonus').textContent = fmt(FF.starBonus(st) * 100);
    $('frGain').textContent = fmt(gain);
    $('frNext').textContent = won(Math.max(0, FF.nextStarAt(st) - st.allTime));
    const pb = $('btnPrestige');
    pb.disabled = gain < 1;
    pb.textContent = gain < 1 ? (st.starsTotal ? '다음 별까지 ' + won(Math.max(0, FF.nextStarAt(st) - st.allTime)) + ' 더 벌기' : '누적 수익 ' + won(1e9) + ' 이상 필요') : '프랜차이즈 확장하기 (+' + fmt(gain) + ' 별)';
    const list = $('legacyList');
    if (!legacyBuilt) {
      legacyBuilt = true;
      list.appendChild(el('div', 'secTitle', ico('star', 'inl') + ' 본사 투자 (별 사용)'));
      FF.LEGACY.forEach((l) => {
        const row = el('div', 'row'); row.dataset.id = l.id;
        row.innerHTML = `<div class="ic">${ART.get(l.icon)}<span class="cnt"></span></div><div class="mid"><div class="nm">${l.name}</div><div class="ds">${l.desc}</div></div><button class="buy star"></button>`;
        row.querySelector('.buy').addEventListener('click', () => {
          if (FF.buyLegacy(st, l.id)) {
            sfx.ach(); flash(row);
            const r = row.getBoundingClientRect(); burst(r.left + 30, r.top + r.height / 2, 'star', 8, { size: 20 });
            toast(l.icon, l.name + ' Lv.' + FF.L(st, l.id)); renderAll();
          }
        });
        list.appendChild(row);
      });
    }
    let can = 0;
    list.querySelectorAll('.row[data-id]').forEach((row) => {
      const l = FF.LEGACY_BY_ID[row.dataset.id];
      const lv = FF.L(st, l.id), max = lv >= l.max;
      const c = FF.legacyCost(st, l.id), ok = !max && st.stars >= c;
      if (ok) can++;
      row.querySelector('.cnt').textContent = lv + '/' + l.max;
      row.className = 'row' + (max ? ' done' : ok ? ' can' : '');
      const b = row.querySelector('.buy');
      b.className = 'buy star' + (ok ? ' on' : ''); b.disabled = !ok;
      b.innerHTML = max ? 'MAX' : fmt(c) + ' 별<small>투자</small>';
    });
    setBadge('badgeFr', gain >= Math.max(1, st.starsTotal * 0.5) || can ? '!' : 0);
  }
  function confirmPrestige() {
    const gain = FF.starsGain(st);
    if (gain < 1) return;
    modal('프랜차이즈 확장', `정말 새 지점을 열까요?<br><b>+${fmt(gain)} 별</b>을 받고 돈·직원·업그레이드·메뉴가 초기화됩니다.<br>별 1개당 수익이 영구적으로 늘어나요.`, [
      { text: '취소' },
      { text: '확장하기!', cls: 'gold', fn: () => {
        const g = FF.prestige(st);
        removeVip(); upKey = ''; recKey = -1;
        sfx.fanfare(); vibrate([30, 50, 30]);
        banner('store', st.prestiges + '호점 오픈!', '+' + fmt(g) + ' 별 획득', 'gold');
        rainConfetti(140);
        save(); renderAll();
      } },
    ], 'store');
  }

  let achBuilt = false, achSel = null, achShown = -1;
  function renderAch() {
    const grid = $('achGrid');
    if (!achBuilt) {
      achBuilt = true;
      FF.ACH.forEach((a) => {
        const d = el('button', 'ach', ART.get(a.icon)); d.dataset.id = a.id;
        d.addEventListener('click', () => {
          if (achSel) achSel.classList.remove('sel');
          achSel = d; d.classList.add('sel');
          const on = !!st.ach[a.id];
          $('achDetail').innerHTML = `${ico(a.icon, 'inl')} <b>${on ? a.name : '???'}</b> · ${on ? '달성' : '미달성'}<br>${a.desc}`;
        });
        grid.appendChild(d);
      });
    }
    const n = FF.achCount(st);
    if (n !== achShown) {
      achShown = n;
      grid.querySelectorAll('.ach').forEach((d) => d.classList.toggle('on', !!st.ach[d.dataset.id]));
    }
    $('achInfo').innerHTML = `달성 <b>${n} / ${FF.ACH.length}</b> · 업적 1개당 전체 수익 <b>+1%</b> (현재 +${n}%)`;
  }

  function renderStats() {
    const items = [
      ['현재 보유 돈', won(st.money)], ['초당 수익', won(FF.cps(st))],
      ['탭 1회 수익', won(FF.clickValue(st))], ['이번 지점 수익', won(st.runEarned)],
      ['누적 수익 (전체)', won(st.allTime)], ['탭으로 번 돈', won(st.clickEarned)],
      ['총 탭 횟수', st.totalClicks.toLocaleString('ko-KR')], ['최고 콤보', st.bestCombo + ''],
      ['대박 탭', st.crits + '회'], ['불맛 피버', st.fevers + '회'],
      ['손님 팁', st.tips + '회'], ['완료한 주문서', st.qDone + '개'],
      ['VIP 응대', st.vipTotal + '회'], ['프랜차이즈', st.prestiges + '회'],
      ['총 플레이 시간', fmtTime(st.playTime)], ['이번 지점 영업 시간', fmtTime(st.runTime)],
      ['가게 등급', FF.TIERS[FF.tierIndex(st)].name], ['전체 수익 배율', '×' + fmt(FF.globalMult(st))],
      ['업적', FF.achCount(st) + ' / ' + FF.ACH.length], ['직원 수', st.staff.reduce((a, b) => a + b, 0) + '명'],
    ];
    $('statsBox').innerHTML = items.map((i) => `<div class="stat"><span>${i[0]}</span><b>${i[1]}</b></div>`).join('');
  }

  function setBadge(id, v) { const b = $(id); if (!b) return; b.textContent = v || ''; b.classList.toggle('on', !!v); }

  // ───────────── 가게 화면 ─────────────
  let lastTier = -1, dishKey = '', buffKey = '';
  function renderScene() {
    const ti = FF.tierIndex(st);
    if (ti !== lastTier) {
      if (lastTier >= 0 && ti > lastTier) {
        banner('trophy', '가게 등급 상승!', FF.TIERS[ti].name + ' · 전체 수익 +' + (FF.TIER_BONUS * 100) + '%', 'gold');
        rainConfetti(120); sfx.fanfare();
      }
      lastTier = ti;
      const t = FF.TIERS[ti];
      const bgImg = SCENE_BG[Math.min(ti, SCENE_BG.length - 1)];
      $('sceneBg').style.background = `url('img/bg/${bgImg}.png') center bottom / cover no-repeat, linear-gradient(180deg, ${t.bg[0]}, ${t.bg[1]})`;
      $('scene').classList.add('hasBg');
      $('sceneBg').style.setProperty('--floor', t.floor);
      $('tierName').textContent = t.name;
      $('scene').dataset.tier = ti;
    }
    renderCrew();
    const nt = FF.TIERS[ti + 1];
    $('tierNext').textContent = nt ? '다음: ' + nt.name + ' (' + won(nt.req) + ')' : '최고 등급!';
    const dk = 'recipe:' + (st.recipes - 1);
    if (dk !== dishKey) { dishKey = dk; $('dishIcon').innerHTML = ART.get(dk); }
    $('clickVal').textContent = '+' + won(FF.clickValue(st) * comboMult());
    const bk = st.buffs.map((b) => b.id).join(',');
    const bx = $('buffs');
    if (bk !== buffKey) {
      buffKey = bk;
      bx.innerHTML = st.buffs.map((b) => `<div class="buff ${b.id}">${ico(b.id === 'fever' ? 'fire' : b.id === 'chest' ? 'chest' : 'ticket', 'inl')}<span class="bn"></span><div class="bar"><i></i></div></div>`).join('');
    }
    st.buffs.forEach((b, i) => {
      const d = bx.children[i]; if (!d) return;
      d.querySelector('.bn').textContent = `${b.name} ${[b.prod > 1 ? '생산 ×' + b.prod : '', b.click > 1 ? '탭 ×' + b.click : ''].filter(Boolean).join(' ')} · ${Math.ceil(b.left)}초`;
      d.querySelector('.bar i').style.width = (b.left / b.dur * 100) + '%';
    });
    const fever = FF.inFever(st);
    $('scene').classList.toggle('feverOn', fever);
    $('feverFill').style.width = (fever ? (st.buffs.find((b) => b.id === 'fever').left / FF.FEVER_DUR) : st.fever) * 100 + '%';
    $('feverTxt').textContent = fever ? '피버!' : Math.floor(st.fever * 100) + '%';
    $('feverWrap').classList.toggle('full', fever || st.fever > 0.8);
  }

  let shownMoney = 0;
  function renderTop(dt) {
    const target = st.money;
    if (dt && Math.abs(target - shownMoney) > 0.5 && target > shownMoney) shownMoney += (target - shownMoney) * Math.min(1, dt * 12);
    else shownMoney = target;
    $('money').textContent = won(shownMoney);
    $('cps').textContent = won(FF.cps(st));
    $('starsCount').textContent = fmt(st.starsTotal);
  }

  function renderAll() {
    renderTop(); renderScene(); renderQuest();
    renderUpgrades(); renderRecipes(); renderFranchise();
    if (curTab === 'staff') renderStaff();
    if (curTab === 'ach') renderAch();
    if (curTab === 'more') renderStats();
  }

  // ───────────── 오프라인 수익 ─────────────
  function handleAway(sec, onLoad) {
    if (sec < 30) return;
    const capped = Math.min(sec, FF.offlineCapHours(st) * 3600);
    const rate = FF.offlineRate(st);
    const v = FF.baseCps(st) * capped * rate;
    st.playTime += capped; st.runTime += capped;
    st.buffs = [];
    if (v <= 0) return;
    FF.earn(st, v);
    modal(onLoad ? '다시 오신 걸 환영해요!' : '자리를 비운 동안', `${fmtTime(sec)} 동안 직원들이 가게를 지켰어요.<br>
      오프라인 수익 <b style="color:var(--accent)">${won(v)}</b> 획득!<br>
      <small style="color:var(--muted)">효율 ${Math.round(rate * 100)}% · 최대 ${FF.offlineCapHours(st)}시간 (본사 투자 「야간 영업」으로 강화)</small>`,
      [{ text: '좋아요!', cls: 'gold', fn: () => { flyCoins(innerWidth / 2, innerHeight / 2, 16); sfx.fanfare(); } }], 'moon');
  }

  // ───────────── 메인 루프 ─────────────
  let last = Date.now(), slowAcc = 0, saveAcc = 0, coinAcc = 0;
  function loop() {
    const now = Date.now();
    let dt = (now - last) / 1000; last = now;
    if (dt > 60) { handleAway(dt, false); dt = 0; }
    if (dt > 0) FF.tick(st, dt);
    if (performance.now() - lastTap > 1200) {
      if (combo >= 5) $('combo').className = '';
      combo = 0;
      if (!FF.inFever(st)) st.fever = Math.max(0, st.fever - 0.06 * dt);
    }
    st.vipTimer -= dt;
    if (st.vipTimer <= 0) { spawnVip(); st.vipTimer = (90 + Math.random() * 110) * FF.vipIntervalMult(st); }
    custTimer -= dt;
    if (custTimer <= 0) {
      spawnCustomer();
      const busy = Math.min(1, Math.log10(1 + st._cps) / 12);
      custTimer = 3.2 - busy * 2.2 + Math.random() * 1.5;
    }
    coinAcc += dt;
    if (st._cps > 0 && coinAcc > 1.6 && !document.hidden) {
      coinAcc = 0;
      const d = $('dish').getBoundingClientRect();
      flyCoins(d.left + d.width / 2, d.top + d.height * 0.3, 1);
    }
    renderTop(dt);
    slowAcc += dt; saveAcc += dt;
    if (slowAcc >= 0.25) {
      slowAcc = 0;
      renderAll();
      const got = FF.checkAch(st);
      if (got.length > 2) { toast('trophy', '업적 ' + got.length + '개 달성!', got.map((a) => a.name).slice(0, 4).join(', ') + (got.length > 4 ? ' 외' : '') + ' · 수익 +' + got.length + '%'); sfx.ach(); }
      else got.forEach((a) => { toast(a.icon, '업적 달성: ' + a.name, a.desc + ' · 수익 +1%'); sfx.ach(); });
    }
    if (saveAcc >= 10) { saveAcc = 0; save(); }
  }

  // ───────────── 초기화 ─────────────
  function init() {
    st = load();
    shownMoney = st.money;
    document.querySelectorAll('[data-art]').forEach((e) => (e.innerHTML = ART.get(e.dataset.art)));
    buildStaff();

    const dish = $('dish');
    dish.addEventListener('pointerdown', onDishPress);
    dish.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && (e.target === document.body || e.target === dish)) { e.preventDefault(); onDishPress({}); }
    });
    $('quest').addEventListener('click', claimQuest);

    document.querySelectorAll('#tabs button').forEach((b) => b.addEventListener('click', () => {
      curTab = b.dataset.tab;
      document.querySelectorAll('#tabs button').forEach((x) => x.classList.toggle('active', x === b));
      document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.id === 'tab-' + curTab));
      $('tabBody').scrollTop = 0;
      renderAll();
    }));
    document.querySelectorAll('#buyAmt button').forEach((b) => {
      b.classList.toggle('on', String(st.settings.buy) === b.dataset.n);
      b.addEventListener('click', () => {
        st.settings.buy = b.dataset.n === 'max' ? 'max' : +b.dataset.n;
        document.querySelectorAll('#buyAmt button').forEach((x) => x.classList.toggle('on', x === b));
        renderStaff();
      });
    });
    $('buyAllUp').addEventListener('click', buyAllUpgrades);
    $('starsTop').addEventListener('click', () => document.querySelector('#tabs [data-tab="franchise"]').click());

    $('optSound').checked = st.settings.sound;
    $('optVibrate').checked = st.settings.vibrate;
    $('optSound').onchange = (e) => { st.settings.sound = e.target.checked; save(); };
    $('optVibrate').onchange = (e) => { st.settings.vibrate = e.target.checked; save(); };
    $('btnSave').onclick = () => { save(); toast('save', '저장 완료!'); };
    $('btnExport').onclick = () => {
      modal('세이브 내보내기', '아래 코드를 복사해 두면 다른 기기에서도 이어 할 수 있어요.<textarea id="saveTxt" readonly>' + encodeSave() + '</textarea>', [
        { text: '복사', fn: () => { const t = $('saveTxt'); t.select(); try { navigator.clipboard.writeText(t.value); toast('check', '복사했어요!'); } catch (e) { document.execCommand('copy'); } return false; } },
        { text: '닫기' }], 'save');
    };
    $('btnImport').onclick = () => {
      modal('세이브 불러오기', '내보낸 세이브 코드를 붙여 넣으세요. 현재 진행은 덮어써집니다.<textarea id="loadTxt"></textarea>', [
        { text: '취소' },
        { text: '불러오기', cls: 'gold', fn: () => {
          try { st = decodeSave($('loadTxt').value); st.lastSave = Date.now(); save(); location.reload(); }
          catch (e) { toast('lock', '올바르지 않은 세이브 코드예요.'); return false; }
        } }], 'save');
    };
    $('btnReset').onclick = () => {
      modal('처음부터 다시', '모든 진행(별, 업적 포함)이 삭제됩니다. 되돌릴 수 없어요!', [
        { text: '취소' },
        { text: '전부 삭제', cls: 'danger', fn: () => { localStorage.removeItem(SAVE_KEY); st = FF.newState(); save(); location.reload(); } }], 'lock');
    };

    const away = (Date.now() - (st.lastSave || Date.now())) / 1000;
    st._cps = FF.baseCps(st);
    if (st.allTime > 0) handleAway(away, true);
    if (st.allTime === 0) {
      modal('푸드 팩토리에 오신 걸 환영해요!', `작은 포장마차에서 시작해 우주 최고의 레스토랑을 만들어 보세요.
        <ul class="welcome">
          <li>${ico('recipe:0', 'inl')}<span>가운데 요리를 <b>연타</b>해서 콤보를 쌓고</span></li>
          <li>${ico('fire', 'inl')}<span><b>불맛 게이지</b>를 가득 채워 피버를 터뜨리고</span></li>
          <li>${ico('people', 'inl')}<span><b>직원</b>을 고용해 자동으로 돈을 벌어요</span></li>
          <li>${ico('heart', 'inl')}<span>들어온 <b>손님을 탭</b>하면 팁을 받고</span></li>
          <li>${ico('order', 'inl')}<span>왼쪽 위 <b>주문서</b>를 완료하면 보상!</span></li>
        </ul>`, [{ text: '영업 시작!', cls: 'gold', fn: () => rainConfetti(80) }], 'logo');
    }

    document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
    addEventListener('pagehide', save);
    addEventListener('beforeunload', save);

    last = Date.now();
    renderAll();
    setInterval(loop, 100);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  init();
  window.__ff = { get st() { return st; }, fmt, save };
})();
