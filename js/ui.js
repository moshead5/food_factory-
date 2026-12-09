/* 푸드 팩토리 - 화면/입력 처리 */
(function () {
  'use strict';
  const FF = window.FF;
  const SAVE_KEY = 'foodFactorySave_v1';
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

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
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return FF.migrate(JSON.parse(raw));
    } catch (e) { /* 손상된 세이브 */ }
    return FF.newState();
  }
  const encodeSave = () => { const o = Object.assign({}, st); delete o._cps; return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); };
  const decodeSave = (s) => FF.migrate(JSON.parse(decodeURIComponent(escape(atob(s.trim())))));

  // ───────────── 사운드 ─────────────
  let actx = null;
  function beep(freq, dur, type, vol) {
    if (!st.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(vol || 0.06, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
    } catch (e) { /* 오디오 미지원 */ }
  }
  const sfx = {
    tap: () => beep(520 + Math.random() * 120, 0.07, 'triangle', 0.05),
    buy: () => { beep(660, 0.08, 'square', 0.03); setTimeout(() => beep(990, 0.1, 'square', 0.03), 70); },
    vip: () => [660, 880, 1100, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'triangle', 0.06), i * 70)),
    ach: () => [784, 988, 1175].forEach((f, i) => setTimeout(() => beep(f, 0.15, 'sine', 0.06), i * 90)),
  };
  const vibrate = (ms) => { if (st.settings.vibrate && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* */ } };

  // ───────────── 토스트 & 모달 ─────────────
  function toast(icon, title, sub) {
    const t = el('div', 'toast', `<span class="ti">${icon}</span><div>${title}${sub ? `<small>${sub}</small>` : ''}</div>`);
    $('toasts').appendChild(t);
    while ($('toasts').children.length > (window.innerWidth < 900 ? 2 : 4)) $('toasts').firstChild.remove();
    setTimeout(() => t.remove(), 3300);
  }
  function modal(title, body, buttons) {
    $('modalTitle').textContent = title;
    $('modalBody').innerHTML = body;
    const box = $('modalBtns'); box.innerHTML = '';
    (buttons || [{ text: '확인' }]).forEach((b) => {
      const btn = el('button', 'btn ' + (b.cls || ''), b.text);
      btn.onclick = () => { if (b.fn && b.fn() === false) return; $('modal').classList.add('hidden'); };
      box.appendChild(btn);
    });
    $('modal').classList.remove('hidden');
  }

  // ───────────── 이펙트 ─────────────
  function floatText(x, y, text, big) {
    const f = el('div', 'float' + (big ? ' big' : ''), text);
    f.style.left = (x - 30) + 'px'; f.style.top = (y - 20) + 'px';
    $('fx').appendChild(f);
    setTimeout(() => f.remove(), 900);
  }
  function particles(x, y, icon, n) {
    for (let i = 0; i < n; i++) {
      const p = el('div', 'particle', icon);
      const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 70;
      p.style.left = (x - 11) + 'px'; p.style.top = (y - 11) + 'px';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d - 30 + 'px');
      p.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
      $('fx').appendChild(p);
      setTimeout(() => p.remove(), 800);
    }
  }
  let fxCount = 0;
  setInterval(() => (fxCount = 0), 250);

  // ───────────── 탭(클릭) ─────────────
  function onDishPress(ev) {
    ev.preventDefault();
    const v = FF.doClick(st);
    const r = $('scene').getBoundingClientRect();
    const x = (ev.clientX || r.left + r.width / 2) - r.left, y = (ev.clientY || r.top + r.height / 2) - r.top;
    if (fxCount++ < 6) {
      floatText(x + (Math.random() * 30 - 15), y, '+' + won(v), FF.clickBuff(st) > 1);
      if (Math.random() < 0.35) particles(x, y, ['💵', '🪙', FF.RECIPES[st.recipes - 1].icon, '✨'][Math.floor(Math.random() * 4)], 2);
    }
    const d = $('dish'); d.classList.add('hit'); clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('hit'), 70);
    sfx.tap(); vibrate(8);
    $('tapHint').style.opacity = st.totalClicks > 30 ? '0.75' : '1';
    renderTop();
  }

  // ───────────── 손님 애니메이션 ─────────────
  let custTimer = 0;
  function spawnCustomer() {
    const box = $('customers');
    if (box.children.length > 7) return;
    const tier = FF.TIERS[FF.tierIndex(st)];
    const c = el('div', 'cust', tier.cust[Math.floor(Math.random() * tier.cust.length)]);
    box.appendChild(c);
    const W = box.clientWidth;
    const stop = W * (0.25 + Math.random() * 0.5);
    const fromRight = Math.random() < 0.5;
    const start = fromRight ? W + 20 : -60, end = fromRight ? -60 : W + 20;
    if (!fromRight) c.style.transform = 'scaleX(-1)';
    const walk1 = Math.abs(start - stop) * 6, walk2 = Math.abs(end - stop) * 6;
    const total = walk1 + 1400 + walk2;
    c.animate([
      { left: start + 'px', offset: 0 },
      { left: stop + 'px', offset: walk1 / total },
      { left: stop + 'px', offset: (walk1 + 1400) / total },
      { left: end + 'px', offset: 1 },
    ], { duration: total, easing: 'linear' });
    setTimeout(() => {
      const b = el('span', 'bubble', FF.RECIPES[st.recipes - 1].icon);
      if (!fromRight) b.style.transform = 'translateX(-50%) scaleX(-1)';
      c.appendChild(b);
      setTimeout(() => b.remove(), 1300);
    }, walk1);
    setTimeout(() => c.remove(), total);
  }

  // ───────────── VIP 손님 ─────────────
  let vipEl = null;
  function spawnVip() {
    if (vipEl) return;
    const scene = $('scene');
    const W = scene.clientWidth, H = scene.clientHeight;
    vipEl = el('button', 'vip', ['🤵', '👸', '🤴', '🧐', '🦸'][Math.floor(Math.random() * 5)]);
    vipEl.setAttribute('aria-label', 'VIP 손님');
    vipEl.style.left = (20 + Math.random() * Math.max(10, W - 120)) + 'px';
    vipEl.style.top = (60 + Math.random() * Math.max(10, H - 160)) + 'px';
    const me = vipEl;
    me.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (vipEl !== me) return;
      const eff = FF.rollVip();
      const v = FF.applyVip(st, eff);
      const r = scene.getBoundingClientRect();
      particles(ev.clientX - r.left, ev.clientY - r.top, '⭐', 10);
      floatText(ev.clientX - r.left, ev.clientY - r.top, eff.name, true);
      toast('🤵', eff.name, eff.id === 'tip' ? '+' + won(v) : eff.desc + ' · ' + Math.round(eff.dur * FF.vipDurMult(st)) + '초');
      sfx.vip(); vibrate([20, 40, 20]);
      removeVip(); renderAll();
    });
    $('vipLayer').appendChild(me);
    me._t = setTimeout(removeVip, 13000);
  }
  function removeVip() { if (vipEl) { clearTimeout(vipEl._t); vipEl.remove(); vipEl = null; } }

  // ───────────── 화면 구성 ─────────────
  let curTab = 'staff';
  const staffRows = [];
  function buildStaff() {
    const list = $('staffList'); list.innerHTML = '';
    FF.STAFF.forEach((s, i) => {
      const row = el('div', 'row');
      row.innerHTML = `<div class="ic">${s.icon}<span class="cnt">0</span></div>
        <div class="mid"><div class="nm">${s.name}</div><div class="ds"></div><div class="prog"><i></i></div></div>
        <button class="buy"></button>`;
      const btn = row.querySelector('.buy');
      btn.addEventListener('click', () => {
        const n = st.settings.buy === 'max' ? 'max' : +st.settings.buy;
        if (FF.buyStaff(st, i, n)) {
          sfx.buy(); vibrate(10);
          if (st.staff[i] === 1 || n !== 1) toast(s.icon, s.name + ' 고용!', '보유 ' + st.staff[i] + '명');
          renderAll();
        }
      });
      list.appendChild(row);
      staffRows.push({ row, cnt: row.querySelector('.cnt'), nm: row.querySelector('.nm'), ic: row.querySelector('.ic'), ds: row.querySelector('.ds'), prog: row.querySelector('.prog i'), btn });
    });
  }
  function nextTierReq(i) {
    const owned = st.staff[i];
    for (let t = 0; t < 10; t++) {
      const req = [1, 5, 25, 50, 100, 150, 200, 250, 300, 350][t];
      if (owned < req) return req;
    }
    return null;
  }
  function renderStaff() {
    let shownLocked = false;
    FF.STAFF.forEach((s, i) => {
      const r = staffRows[i];
      const vis = FF.staffVisible(st, i);
      if (!vis) {
        if (shownLocked) { r.row.style.display = 'none'; return; }
        shownLocked = true;
        r.row.style.display = ''; r.row.className = 'row locked';
        r.ic.firstChild.nodeValue = '❔'; r.cnt.textContent = '0';
        r.nm.textContent = '??? (잠김)';
        r.ds.innerHTML = '누적 수익 ' + won(s.base * 0.5) + ' 달성 시 공개';
        r.prog.style.width = Math.min(100, st.runEarned / (s.base * 0.5) * 100) + '%';
        r.btn.className = 'buy'; r.btn.disabled = true; r.btn.innerHTML = won(s.base) + '<small>고용</small>';
        return;
      }
      r.row.style.display = '';
      r.ic.firstChild.nodeValue = s.icon;
      r.nm.textContent = s.name;
      r.cnt.textContent = st.staff[i];
      const unit = FF.staffUnitCps(st, i);
      const tot = unit * st.staff[i];
      const next = nextTierReq(i);
      r.ds.innerHTML = `1명당 <b>${won(unit)}/초</b>` + (st.staff[i] ? ` · 합계 ${won(tot)}/초` : '') +
        `<br>${s.desc}` + (next ? ` · 다음 강화 ${next}명` : '');
      const prevReq = [0, 1, 5, 25, 50, 100, 150, 200, 250, 300, 350].filter((x) => x <= st.staff[i]).pop();
      r.prog.style.width = next ? ((st.staff[i] - prevReq) / (next - prevReq) * 100) + '%' : '100%';
      let n = st.settings.buy === 'max' ? Math.max(1, FF.staffMaxAffordable(st, i)) : +st.settings.buy;
      const cost = FF.staffCost(st, i, n);
      const can = st.money >= cost;
      r.row.className = 'row' + (can ? ' can' : '');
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
        row.innerHTML = `<div class="ic">${u.icon}</div><div class="mid"><div class="nm">${u.name}</div><div class="ds">${u.desc}</div></div><button class="buy"></button>`;
        row.querySelector('.buy').addEventListener('click', () => {
          if (FF.buyUpgrade(st, u.id)) { sfx.buy(); vibrate(10); toast(u.icon, u.name, u.desc); renderAll(); }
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
    if (n) { sfx.buy(); toast('🔧', '업그레이드 ' + n + '개 구매!'); renderAll(); }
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
          row.innerHTML = `<div class="ic">${r.icon}</div><div class="mid"><div class="nm">${r.name}</div><div class="ds">${i === 0 ? '기본 메뉴' : '개발 완료 · 수익 ×' + FF.RECIPE_MULT}</div></div><div class="buy">✓</div>`;
        } else if (i === st.recipes) {
          row.id = 'nextRecipe';
          row.innerHTML = `<div class="ic">${r.icon}</div><div class="mid"><div class="nm">${r.name}</div><div class="ds">신메뉴 개발 · 전체 수익 ×${FF.RECIPE_MULT}<br>탭하는 요리가 바뀌어요!</div></div><button class="buy"></button>`;
          row.querySelector('.buy').addEventListener('click', () => {
            if (FF.buyRecipe(st)) {
              sfx.ach(); vibrate([15, 30, 15]);
              toast(r.icon, '신메뉴 「' + r.name + '」 출시!', '전체 수익 ×' + FF.RECIPE_MULT);
              const d = $('scene').getBoundingClientRect();
              particles(d.width / 2, d.height * 0.55, r.icon, 12);
              renderAll();
            }
          });
        } else {
          row.className = 'row locked';
          row.innerHTML = `<div class="ic">❔</div><div class="mid"><div class="nm">??? 비밀 레시피</div><div class="ds">이전 메뉴를 먼저 개발하세요</div></div><div class="buy">${won(r.cost)}</div>`;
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
    const bonus = FF.starBonus(st) * 100;
    if (!$('btnPrestige')) {
      $('frHead').innerHTML = `<h3>🏪 프랜차이즈 확장</h3>
      <p>지금까지 번 돈을 바탕으로 새 지점을 내고 처음부터 다시 시작합니다. 받은 <b>별 ⭐</b>은 영구적으로 남아 수익을 늘려 줘요.</p>
      <p>보유 별 <span class="big" id="frStars"></span> · 누적 별 <span id="frTotal"></span> (수익 +<span id="frBonus"></span>%)</p>
      <p>지금 확장하면 <b style="color:var(--gold)">+<span id="frGain"></span> ⭐</b> · 다음 별까지 <span id="frNext"></span></p>
      <p style="opacity:.7">유지: 별, 업적, 누적 기록, 본사 투자 · 초기화: 돈, 직원, 업그레이드, 메뉴</p>
      <button class="btn gold" id="btnPrestige"></button>`;
      $('btnPrestige').onclick = confirmPrestige;
    }
    $('frStars').textContent = fmt(st.stars);
    $('frTotal').textContent = fmt(st.starsTotal);
    $('frBonus').textContent = fmt(bonus);
    $('frGain').textContent = fmt(gain);
    $('frNext').textContent = won(Math.max(0, FF.nextStarAt(st) - st.allTime));
    const pb = $('btnPrestige');
    pb.disabled = gain < 1;
    pb.textContent = gain < 1 ? (st.starsTotal ? '다음 별까지 ' + won(Math.max(0, FF.nextStarAt(st) - st.allTime)) + ' 더 벌기' : '누적 수익 ' + won(1e9) + ' 이상 필요') : '프랜차이즈 확장하기 (+' + fmt(gain) + ' ⭐)';
    const list = $('legacyList');
    if (!legacyBuilt) {
      legacyBuilt = true;
      list.appendChild(el('div', 'secTitle', '⭐ 본사 투자 (별 사용)'));
      FF.LEGACY.forEach((l) => {
        const row = el('div', 'row'); row.dataset.id = l.id;
        row.innerHTML = `<div class="ic">${l.icon}<span class="cnt"></span></div><div class="mid"><div class="nm">${l.name}</div><div class="ds">${l.desc}</div></div><button class="buy star"></button>`;
        row.querySelector('.buy').addEventListener('click', () => {
          if (FF.buyLegacy(st, l.id)) { sfx.ach(); toast(l.icon, l.name + ' Lv.' + FF.L(st, l.id)); renderAll(); }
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
      b.innerHTML = max ? 'MAX' : fmt(c) + ' ⭐<small>투자</small>';
    });
    setBadge('badgeFr', gain >= Math.max(1, st.starsTotal * 0.5) || can ? '!' : 0);
  }
  function confirmPrestige() {
    const gain = FF.starsGain(st);
    if (gain < 1) return;
    modal('🏪 프랜차이즈 확장', `정말 새 지점을 열까요?<br><b>+${fmt(gain)} ⭐</b>을 받고 돈·직원·업그레이드·메뉴가 초기화됩니다.<br>별 1개당 수익이 영구적으로 늘어나요.`, [
      { text: '취소' },
      { text: '확장하기!', cls: 'gold', fn: () => {
        const g = FF.prestige(st);
        removeVip(); upKey = ''; recKey = -1;
        sfx.ach(); vibrate([30, 50, 30]);
        toast('🏪', st.prestiges + '호점 오픈!', '+' + fmt(g) + ' ⭐ 획득');
        save(); renderAll();
      } },
    ]);
  }

  let achBuilt = false, achSel = null, achShown = -1;
  function renderAch() {
    const grid = $('achGrid');
    if (!achBuilt) {
      achBuilt = true;
      FF.ACH.forEach((a) => {
        const d = el('button', 'ach', a.icon); d.dataset.id = a.id;
        d.addEventListener('click', () => {
          if (achSel) achSel.classList.remove('sel');
          achSel = d; d.classList.add('sel');
          const on = !!st.ach[a.id];
          $('achDetail').innerHTML = `<b>${a.icon} ${on ? a.name : '???'}</b> ${on ? '✅ 달성' : '🔒 미달성'}<br>${a.desc}`;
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
      ['총 탭 횟수', st.totalClicks.toLocaleString('ko-KR')], ['VIP 응대', st.vipTotal + '회'],
      ['총 플레이 시간', fmtTime(st.playTime)], ['이번 지점 영업 시간', fmtTime(st.runTime)],
      ['프랜차이즈', st.prestiges + '회'], ['가게 등급', FF.TIERS[FF.tierIndex(st)].name],
      ['전체 수익 배율', '×' + fmt(FF.globalMult(st))], ['업적', FF.achCount(st) + ' / ' + FF.ACH.length],
      ['직원 수', st.staff.reduce((a, b) => a + b, 0) + '명'], ['자동 탭', FF.L(st, 'auto') + '회/초'],
    ];
    $('statsBox').innerHTML = items.map((i) => `<div class="stat"><span>${i[0]}</span><b>${i[1]}</b></div>`).join('');
  }

  function setBadge(id, v) {
    const b = $(id); if (!b) return;
    b.textContent = v || ''; b.classList.toggle('on', !!v);
  }

  let lastTier = -1;
  function renderScene() {
    const ti = FF.tierIndex(st);
    if (ti !== lastTier) {
      if (lastTier >= 0 && ti > lastTier) {
        toast('🏆', '가게 등급 상승!', FF.TIERS[ti].name + ' (전체 수익 +' + (FF.TIER_BONUS * 100) + '%)');
        sfx.ach();
      }
      lastTier = ti;
      const t = FF.TIERS[ti];
      $('sceneBg').style.background = `linear-gradient(180deg, ${t.bg[0]}, ${t.bg[1]})`;
      $('sceneBg').style.setProperty('--floor', t.floor);
      $('tierName').textContent = t.name;
    }
    const nt = FF.TIERS[ti + 1];
    $('tierNext').textContent = nt ? '다음: ' + nt.name + ' (' + won(nt.req) + ')' : '최고 등급!';
    const icon = FF.RECIPES[st.recipes - 1].icon;
    if ($('dishIcon').textContent !== icon) $('dishIcon').textContent = icon;
    $('clickVal').textContent = '+' + won(FF.clickValue(st));
    // 버프
    const bx = $('buffs');
    bx.innerHTML = st.buffs.map((b) => `<div class="buff">${b.name} ${b.prod ? '생산 ×' + b.prod : '탭 ×' + b.click} · ${Math.ceil(b.left)}초<div class="bar"><i style="width:${b.left / b.dur * 100}%"></i></div></div>`).join('');
  }

  function renderTop() {
    $('money').textContent = won(st.money);
    $('cps').textContent = won(FF.cps(st));
    $('starsCount').textContent = fmt(st.starsTotal);
  }

  function renderAll() {
    renderTop(); renderScene();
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
    modal(onLoad ? '🌙 다시 오신 걸 환영해요!' : '🌙 자리를 비운 동안', `${fmtTime(sec)} 동안 직원들이 가게를 지켰어요.<br>
      오프라인 수익 <b style="color:var(--accent)">${won(v)}</b> 획득!<br>
      <small style="color:var(--muted)">효율 ${Math.round(rate * 100)}% · 최대 ${FF.offlineCapHours(st)}시간 (프랜차이즈 상점 「야간 영업」으로 강화)</small>`,
      [{ text: '좋아요!', cls: 'gold' }]);
  }

  // ───────────── 메인 루프 ─────────────
  let last = Date.now(), slowAcc = 0, saveAcc = 0;
  function loop() {
    const now = Date.now();
    let dt = (now - last) / 1000; last = now;
    if (dt > 60) { handleAway(dt, false); dt = 0; }
    if (dt > 0) FF.tick(st, dt);
    // VIP
    st.vipTimer -= dt;
    if (st.vipTimer <= 0) {
      spawnVip();
      st.vipTimer = (90 + Math.random() * 110) * FF.vipIntervalMult(st);
    }
    // 손님 연출
    custTimer -= dt;
    if (custTimer <= 0) {
      spawnCustomer();
      const busy = Math.min(1, Math.log10(1 + st._cps) / 12);
      custTimer = 3.5 - busy * 2.7 + Math.random() * 1.5;
    }
    renderTop();
    slowAcc += dt; saveAcc += dt;
    if (slowAcc >= 0.25) {
      slowAcc = 0;
      renderAll();
      const got = FF.checkAch(st);
      if (got.length > 2) { toast('🏆', '업적 ' + got.length + '개 달성!', got.map((a) => a.name).slice(0, 4).join(', ') + (got.length > 4 ? ' 외' : '') + ' · 수익 +' + got.length + '%'); sfx.ach(); }
      else got.forEach((a) => { toast(a.icon, '업적 달성: ' + a.name, a.desc + ' · 수익 +1%'); sfx.ach(); });
    }
    if (saveAcc >= 10) { saveAcc = 0; save(); }
  }

  // ───────────── 초기화 ─────────────
  function init() {
    st = load();
    buildStaff();

    const dish = $('dish');
    dish.addEventListener('pointerdown', onDishPress);
    dish.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
    document.addEventListener('gesturestart', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
      if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && e.target === document.body) { e.preventDefault(); onDishPress(new MouseEvent('x')); }
    });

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
    $('btnSave').onclick = () => { save(); toast('💾', '저장 완료!'); };
    $('btnExport').onclick = () => {
      modal('💾 세이브 내보내기', '아래 코드를 복사해 두면 다른 기기에서도 이어 할 수 있어요.<textarea id="saveTxt" readonly>' + encodeSave() + '</textarea>', [
        { text: '복사', fn: () => { const t = $('saveTxt'); t.select(); try { navigator.clipboard.writeText(t.value); toast('📋', '복사했어요!'); } catch (e) { document.execCommand('copy'); } return false; } },
        { text: '닫기' }]);
    };
    $('btnImport').onclick = () => {
      modal('📥 세이브 불러오기', '내보낸 세이브 코드를 붙여 넣으세요. 현재 진행은 덮어써집니다.<textarea id="loadTxt"></textarea>', [
        { text: '취소' },
        { text: '불러오기', cls: 'gold', fn: () => {
          try { st = decodeSave($('loadTxt').value); st.lastSave = Date.now(); save(); location.reload(); }
          catch (e) { toast('⚠️', '올바르지 않은 세이브 코드예요.'); return false; }
        } }]);
    };
    $('btnReset').onclick = () => {
      modal('⚠️ 처음부터 다시', '모든 진행(별, 업적 포함)이 삭제됩니다. 되돌릴 수 없어요!', [
        { text: '취소' },
        { text: '전부 삭제', cls: 'danger', fn: () => { localStorage.removeItem(SAVE_KEY); st = FF.newState(); save(); location.reload(); } }]);
    };

    // 오프라인 수익
    const away = (Date.now() - (st.lastSave || Date.now())) / 1000;
    st._cps = FF.baseCps(st);
    if (st.totalClicks > 0 || st.allTime > 0) handleAway(away, true);
    if (st.allTime === 0) {
      modal('🍳 푸드 팩토리에 오신 걸 환영해요!', '작은 포장마차에서 시작해 우주 최고의 레스토랑을 만들어 보세요.<br><br>👆 가운데 요리를 <b>탭</b>해서 돈을 벌고<br>👥 <b>직원</b>을 고용해 자동으로 돈을 벌어요.<br>🤵 반짝이는 <b>VIP 손님</b>은 꼭 탭하세요!', [{ text: '영업 시작!', cls: 'gold' }]);
    }

    document.addEventListener('visibilitychange', () => { if (document.hidden) save();  });
    window.addEventListener('pagehide', save);
    window.addEventListener('beforeunload', save);

    last = Date.now();
    renderAll();
    setInterval(loop, 100);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  init();
  window.__ff = { get st() { return st; }, fmt, save };
})();
