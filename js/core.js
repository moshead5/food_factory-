/* 푸드 팩토리 - 게임 데이터 & 핵심 로직 (DOM 없음, Node에서도 동작) */
(function (root) {
  'use strict';

  // ───────────── 직원 (자동 생산) ─────────────
  const STAFF = [
    { id: 'dish',    name: '설거지 알바',     icon: '🧽', base: 15,     cps: 0.1,    desc: '접시가 반짝반짝. 느리지만 꾸준해요.' },
    { id: 'server',  name: '서빙 알바',       icon: '🙋', base: 100,    cps: 1,      desc: '손님 응대는 맡겨 주세요!' },
    { id: 'cook',    name: '견습 요리사',     icon: '👨‍🍳', base: 1100,   cps: 8,      desc: '칼질 연습 3년 차.' },
    { id: 'head',    name: '주방장',          icon: '🧑‍🍳', base: 12000,  cps: 47,     desc: '주방의 지휘관. 불 조절의 달인.' },
    { id: 'pastry',  name: '파티시에',        icon: '🧁', base: 130000, cps: 260,    desc: '디저트 매출이 폭발합니다.' },
    { id: 'somm',    name: '소믈리에',        icon: '🍷', base: 1.4e6,  cps: 1400,   desc: '객단가를 올리는 마법사.' },
    { id: 'rider',   name: '배달 라이더',     icon: '🛵', base: 2e7,    cps: 7800,   desc: '동네 구석구석 30분 안에!' },
    { id: 'manager', name: '점장',            icon: '💼', base: 3.3e8,  cps: 44000,  desc: '모든 운영을 최적화합니다.' },
    { id: 'robot',   name: '요리 로봇',       icon: '🤖', base: 5.1e9,  cps: 260000, desc: '24시간 쉬지 않는 주방 로봇.' },
    { id: 'star',    name: '스타 셰프',       icon: '🌟', base: 7.5e10, cps: 1.6e6,  desc: '방송 출연 한 번이면 웨이팅 3시간.' },
    { id: 'lab',     name: '미식 연구소',     icon: '🧪', base: 1e12,   cps: 1e7,    desc: '분자 요리로 새로운 맛을 창조.' },
    { id: 'factory', name: '푸드 팩토리',     icon: '🏭', base: 1.4e13, cps: 6.5e7,  desc: '하루 백만 인분을 찍어냅니다.' },
    { id: 'space',   name: '우주 주방',       icon: '🚀', base: 1.7e14, cps: 4.3e8,  desc: '무중력 볶음밥, 은하계 히트 메뉴.' },
    { id: 'time',    name: '시간여행 셰프',   icon: '⏳', base: 2.1e15, cps: 2.9e9,  desc: '어제 팔 음식을 내일 만들어 옵니다.' },
    { id: 'dim',     name: '차원 미식관',     icon: '🌀', base: 2.6e16, cps: 2.1e10, desc: '평행우주의 손님까지 받습니다.' },
  ];
  const STAFF_GROWTH = 1.15;

  // 직원별 강화 업그레이드 (보유 수 조건, 생산량 ×2)
  const TIER_REQ = [1, 5, 25, 50, 100, 150, 200, 250, 300, 350];
  const TIER_COST = [10, 50, 500, 5e4, 5e6, 5e8, 5e10, 5e12, 5e14, 5e16];
  const TIER_NAMES = ['기본 교육', '숙련 매뉴얼', '장인 정신', '전문 자격증', '명장 인증',
    '전설의 비법', '신의 손', '초월 수련', '우주적 감각', '무한의 경지'];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

  const UPGRADES = [];
  STAFF.forEach((s, i) => {
    TIER_REQ.forEach((req, t) => {
      UPGRADES.push({
        id: 's' + i + '_' + t, type: 'staff', staff: i, tier: t,
        name: s.name + ' · ' + TIER_NAMES[t], icon: s.icon,
        cost: s.base * TIER_COST[t],
        desc: s.name + ' 생산량 ×2',
        reqText: s.name + ' ' + req + '명 보유',
        req: (st) => st.staff[i] >= req,
      });
    });
  });

  // 클릭 업그레이드
  [['잘 드는 식칼', '🔪', 100], ['무쇠 프라이팬', '🍳', 500], ['셰프 앞치마', '🥼', 1e4]].forEach((u, k) => {
    UPGRADES.push({ id: 'cm' + k, type: 'clickMult', name: u[0], icon: u[1], cost: u[2],
      desc: '탭 수익 ×2', reqText: '', req: () => true });
  });
  const CLICK_PCT_COSTS = [5e4, 5e6, 5e8, 5e10, 5e12, 5e14, 5e16, 5e18, 5e20, 5e22];
  CLICK_PCT_COSTS.forEach((c, k) => {
    UPGRADES.push({ id: 'cp' + k, type: 'clickPct', name: '손맛 비법 ' + ROMAN[k], icon: '✋', cost: c,
      desc: '탭할 때 초당 수익의 1%를 추가로 획득', reqText: '탭 ' + ((k + 1) * 200) + '회',
      req: (st) => st.clicks >= (k + 1) * 200 });
  });

  // 가게 업그레이드 (전체 수익 ×1.25)
  [['네온 간판', '🪧', 2e4], ['아늑한 인테리어', '🛋️', 5e5], ['테라스 좌석', '⛱️', 2e7], ['SNS 마케팅', '📱', 1e9],
   ['TV 맛집 방송', '📺', 5e10], ['배달 앱 입점', '📦', 3e12], ['전국 광고', '📣', 2e14], ['해외 진출', '✈️', 1.5e16],
   ['위성 광고', '🛰️', 1e18], ['은하 프랜차이즈', '🌌', 1e20], ['차원 간 물류망', '🕳️', 1e22], ['만물의 맛', '♾️', 1e24]]
    .forEach((u, k) => {
      UPGRADES.push({ id: 'g' + k, type: 'global', name: u[0], icon: u[1], cost: u[2],
        desc: '전체 수익 ×1.25', reqText: '', req: () => true });
    });

  // VIP 업그레이드
  [['레드 카펫', '🎟️', 7.7e4], ['VIP 라운지', '🥂', 7.7e7], ['황금 예약석', '🪑', 7.7e10], ['프라이빗 룸', '🚪', 7.7e13]]
    .forEach((u, k) => {
      UPGRADES.push({ id: 'v' + k, type: 'vip', name: u[0], icon: u[1], cost: u[2],
        desc: 'VIP 손님 등장 간격 -15%, 효과 시간 +20%', reqText: 'VIP 손님 ' + (k * 3 + 1) + '회 응대',
        req: (st) => st.vipClicks >= k * 3 + 1 });
    });

  const UPG_BY_ID = {};
  UPGRADES.forEach((u) => (UPG_BY_ID[u.id] = u));

  // ───────────── 메뉴 (레시피) ─────────────
  const RECIPE_MULT = 1.3;
  const RECIPES = [
    { name: '계란 프라이',   icon: '🍳', cost: 0 },
    { name: '주먹밥',         icon: '🍙', cost: 300 },
    { name: '라면',           icon: '🍜', cost: 6000 },
    { name: '핫도그',         icon: '🌭', cost: 1.2e5 },
    { name: '떡꼬치',         icon: '🍢', cost: 3e6 },
    { name: '수제 버거',      icon: '🍔', cost: 7e7 },
    { name: '화덕 피자',      icon: '🍕', cost: 1.5e9 },
    { name: '타코',           icon: '🌮', cost: 3e10 },
    { name: '인도 커리',      icon: '🍛', cost: 7e11 },
    { name: '모둠 초밥',      icon: '🍣', cost: 1.5e13 },
    { name: '티본 스테이크',  icon: '🥩', cost: 3e14 },
    { name: '랍스터 그릴',    icon: '🦞', cost: 7e15 },
    { name: '딤섬 코스',      icon: '🥟', cost: 1.5e17 },
    { name: '해산물 파에야',  icon: '🥘', cost: 3e18 },
    { name: '치즈 퐁듀',      icon: '🫕', cost: 7e19 },
    { name: '웨딩 케이크',    icon: '🎂', cost: 1.5e21 },
    { name: '황금 월병',      icon: '🥮', cost: 3e22 },
    { name: '은하수 파르페',  icon: '🍨', cost: 7e23 },
    { name: '우주 도시락',    icon: '🍱', cost: 1.5e25 },
    { name: '전설의 만찬',    icon: '👑', cost: 3e26 },
  ];

  // ───────────── 가게 등급 (누적 수익) ─────────────
  const TIERS = [
    { name: '포장마차',         req: 0,    bg: ['#3a2340', '#7a3b3b'], floor: '#5a3a2a', cust: ['🧑', '👩', '👴', '👵'] },
    { name: '분식집',           req: 1e3,  bg: ['#ff9a5a', '#ffd27a'], floor: '#b5835a', cust: ['🧑', '👩', '🧒', '👦', '👧'] },
    { name: '동네 식당',        req: 1e5,  bg: ['#ffb36b', '#ffe3a3'], floor: '#9c6b43', cust: ['🧑', '👩', '👨‍🦰', '👱‍♀️', '🧓'] },
    { name: '소문난 맛집',      req: 1e7,  bg: ['#ff7e7e', '#ffd0a0'], floor: '#8a5a3a', cust: ['🧑', '👩', '🧑‍💼', '👨‍👩‍👧', '📸'] },
    { name: '패밀리 레스토랑',  req: 1e9,  bg: ['#7ec8ff', '#d4f0ff'], floor: '#c9a27a', cust: ['👨‍👩‍👧‍👦', '🧑', '👩', '🧒', '👴'] },
    { name: '고급 레스토랑',    req: 1e11, bg: ['#3d2c5e', '#8e6bbf'], floor: '#4b3a2a', cust: ['🤵', '👰', '🧑‍💼', '💃', '🕺'] },
    { name: '호텔 다이닝',      req: 1e13, bg: ['#1f3b4d', '#c9a45c'], floor: '#2e2a24', cust: ['🤵', '👸', '🤴', '🧑‍💼', '💃'] },
    { name: '미슐랭 1스타',     req: 1e15, bg: ['#5b0e1a', '#d4a24c'], floor: '#2a1a12', cust: ['🤵', '👸', '🤴', '🧐', '👨‍⚖️'] },
    { name: '미슐랭 3스타',     req: 1e17, bg: ['#141414', '#d4af37'], floor: '#1c1c1c', cust: ['🤴', '👸', '🧐', '🦸', '🧙'] },
    { name: '글로벌 체인',      req: 1e19, bg: ['#0b486b', '#3b8686'], floor: '#18343c', cust: ['🧑‍🚀', '🦸', '🧙', '🧛', '🧜'] },
    { name: '우주 정거장 식당', req: 1e22, bg: ['#020024', '#2d1b69'], floor: '#1b1440', cust: ['🧑‍🚀', '👽', '🤖', '👾', '🛸'] },
    { name: '차원 미식관',      req: 1e25, bg: ['#12002e', '#b0008e'], floor: '#2a0040', cust: ['👽', '👾', '🧞', '🐉', '🦄'] },
  ];
  const TIER_BONUS = 0.05;

  // ───────────── 프랜차이즈 (환생) 상점 ─────────────
  const LEGACY = [
    { id: 'starpow', name: '브랜드 가치',  icon: '💎', base: 5,  growth: 3,   max: 8,  desc: '별 1개당 수익 보너스 +0.25%p (기본 1%)' },
    { id: 'click',   name: '전설의 손맛',  icon: '🖐️', base: 1,  growth: 2.2, max: 20, desc: '탭 수익 ×2' },
    { id: 'auto',    name: '자동 조리기',  icon: '⚙️', base: 2,  growth: 1.8, max: 20, desc: '초당 자동 탭 +1회' },
    { id: 'seed',    name: '창업 자금',    icon: '💰', base: 1,  growth: 3,   max: 10, desc: '프랜차이즈 시 시작 자금 (레벨마다 ×10)' },
    { id: 'discount',name: '협력 업체',    icon: '🤝', base: 5,  growth: 2.2, max: 10, desc: '직원 고용 비용 -3%' },
    { id: 'offline', name: '야간 영업',    icon: '🌙', base: 2,  growth: 2,   max: 10, desc: '오프라인 수익 +10%p, 최대 시간 +2시간' },
    { id: 'vip',     name: '단골 관리',    icon: '📇', base: 3,  growth: 2,   max: 8,  desc: 'VIP 등장 간격 -8%, 효과 시간 +10%' },
    { id: 'keep',    name: '비법 노트',    icon: '📒', base: 8,  growth: 3,   max: 6,  desc: '프랜차이즈 후 메뉴를 1개씩 더 유지' },
    { id: 'staffkit',name: '인력 파견',    icon: '🧳', base: 4,  growth: 2.4, max: 10, desc: '프랜차이즈 시 하위 직원들을 미리 고용' },
  ];
  const LEGACY_BY_ID = {};
  LEGACY.forEach((l) => (LEGACY_BY_ID[l.id] = l));
  const STAR_DIV = 1e9; // 별 = floor(cbrt(누적수익 / 1e9))

  // ───────────── VIP 손님 효과 ─────────────
  const VIP_EFFECTS = [
    { id: 'frenzy', name: '단체 손님 러시!', desc: '생산량 ×7', weight: 45, dur: 60, prod: 7 },
    { id: 'tip',    name: '통 큰 팁!',       desc: '즉시 보너스', weight: 35 },
    { id: 'hand',   name: '신들린 손맛!',    desc: '탭 수익 ×77', weight: 12, dur: 13, click: 77 },
    { id: 'tv',     name: '맛집 방송 촬영!', desc: '생산량 ×2', weight: 8, dur: 240, prod: 2 },
  ];

  // ───────────── 업적 ─────────────
  const ACH = [];
  const ACH_BONUS = 0.01;
  function addAch(id, name, icon, desc, check) { ACH.push({ id, name, icon, desc, check }); }
  [[1e3, '첫 매출'], [1e5, '동네 유명인'], [1e7, '천만 매출'], [1e9, '10억 클럽'], [1e11, '천억 사장님'],
   [1e13, '10조 신화'], [1e15, '천조 재벌'], [1e17, '10경 제국'], [1e19, '해(垓) 단위'], [1e21, '경제 그 자체'],
   [1e23, '은하 경제권'], [1e25, '우주의 주인'], [1e27, '계산 불가'], [1e29, '무량대수의 꿈']].forEach((t, k) => {
    addAch('earn' + k, t[1], '💰', '누적 수익 ' + t[0].toExponential(0).replace('e+', 'e'), (st) => st.allTime >= t[0]);
  });
  [[10, '탭탭'], [100, '손목 워밍업'], [1000, '프로 탭러'], [5000, '손가락 장인'], [20000, '인간 믹서기'], [50000, '탭의 신']]
    .forEach((t, k) => addAch('click' + k, t[1], '👆', '탭 ' + t[0] + '회', (st) => st.totalClicks >= t[0]));
  STAFF.forEach((s, i) => {
    [[1, '첫 '], [50, ''], [100, ''], [200, ''], [300, '']].forEach((t, k) => {
      addAch('st' + i + '_' + k, k === 0 ? s.name + ' 채용' : s.name + ' ' + t[0] + '명', s.icon,
        s.name + ' ' + t[0] + '명 보유', (st) => st.staff[i] >= t[0]);
    });
  });
  [3, 6, 10, 15, 20].forEach((n, k) => addAch('rec' + k, '메뉴판 ' + n + '종', '📜', '메뉴 ' + n + '개 개발', (st) => st.recipes >= n));
  [1, 10, 50, 150, 400].forEach((n, k) => addAch('vip' + k, 'VIP 응대 ' + n + '회', '🤵', 'VIP 손님 ' + n + '회 응대', (st) => st.vipClicks >= n));
  [1, 3, 5, 10, 25].forEach((n, k) => addAch('pre' + k, '프랜차이즈 ' + n + '호점', '🏪', '프랜차이즈 ' + n + '회', (st) => st.prestiges >= n));
  TIERS.forEach((t, k) => { if (k > 0) addAch('tier' + k, t.name + ' 달성', '🏆', '가게 등급: ' + t.name, (st) => st.allTime >= t.req); });
  [25, 75, 150].forEach((n, k) => addAch('upg' + k, '업그레이드 ' + n + '개', '🔧', '업그레이드 ' + n + '개 구매', (st) => Object.keys(st.ups).length >= n));
  [[3600, '1시간 영업'], [3 * 3600, '3시간 영업'], [10 * 3600, '10시간 영업']].forEach((t, k) =>
    addAch('time' + k, t[1], '⏰', '총 플레이 ' + (t[0] / 3600) + '시간', (st) => st.playTime >= t[0]));
  [[1e3, '초당 천원'], [1e6, '초당 백만원'], [1e9, '초당 10억'], [1e12, '초당 1조'], [1e15, '초당 천조'], [1e18, '초당 백경']].forEach((t, k) =>
    addAch('cps' + k, t[1], '⚡', '초당 수익 ' + t[0].toExponential(0).replace('e+', 'e'), (st) => st._cps >= t[0]));

  // ───────────── 상태 ─────────────
  function newState() {
    return {
      v: 1, money: 0, runEarned: 0, allTime: 0, clickEarned: 0,
      clicks: 0, totalClicks: 0, staff: STAFF.map(() => 0), ups: {}, recipes: 1,
      stars: 0, starsTotal: 0, legacy: {}, ach: {}, prestiges: 0, vipClicks: 0, vipTotal: 0,
      playTime: 0, runTime: 0, buffs: [], lastSave: Date.now(), created: Date.now(),
      vipTimer: 40, settings: { sound: true, buy: 1, vibrate: true }, _cps: 0,
    };
  }
  function migrate(st) {
    const d = newState();
    for (const k in d) if (st[k] === undefined) st[k] = d[k];
    while (st.staff.length < STAFF.length) st.staff.push(0);
    st.settings = Object.assign(d.settings, st.settings || {});
    return st;
  }

  const L = (st, id) => st.legacy[id] || 0;

  // ───────────── 계산 ─────────────
  function staffMult(st, i) {
    let m = 1;
    for (let t = 0; t < TIER_REQ.length; t++) if (st.ups['s' + i + '_' + t]) m *= 2;
    return m;
  }
  function achCount(st) { return Object.keys(st.ach).length; }
  function tierIndex(st) {
    let k = 0;
    for (let i = 0; i < TIERS.length; i++) if (st.allTime >= TIERS[i].req) k = i;
    return k;
  }
  function starBonus(st) { return st.starsTotal * (0.01 + 0.0025 * L(st, 'starpow')); }
  function globalMult(st) {
    let m = Math.pow(RECIPE_MULT, st.recipes - 1);
    for (let k = 0; k < 12; k++) if (st.ups['g' + k]) m *= 1.25;
    m *= 1 + starBonus(st);
    m *= 1 + ACH_BONUS * achCount(st);
    m *= 1 + TIER_BONUS * tierIndex(st);
    return m;
  }
  function prodBuff(st) { let m = 1; st.buffs.forEach((b) => { if (b.prod) m *= b.prod; }); return m; }
  function clickBuff(st) { let m = 1; st.buffs.forEach((b) => { if (b.click) m *= b.click; }); return m; }
  function staffUnitCps(st, i) { return STAFF[i].cps * staffMult(st, i) * globalMult(st); }
  function baseCps(st) {
    const g = globalMult(st);
    let s = 0;
    for (let i = 0; i < STAFF.length; i++) if (st.staff[i]) s += st.staff[i] * STAFF[i].cps * staffMult(st, i);
    return s * g;
  }
  function cps(st) { return baseCps(st) * prodBuff(st); }
  function clickMult(st) {
    let m = 1;
    for (let k = 0; k < 3; k++) if (st.ups['cm' + k]) m *= 2;
    m *= Math.pow(2, L(st, 'click'));
    return m;
  }
  function clickPct(st) {
    let p = 0;
    for (let k = 0; k < CLICK_PCT_COSTS.length; k++) if (st.ups['cp' + k]) p += 0.01;
    return p;
  }
  function clickValue(st) {
    const base = 1 * clickMult(st) * (1 + ACH_BONUS * achCount(st)) * (1 + TIER_BONUS * tierIndex(st));
    return (base + cps(st) * clickPct(st)) * clickBuff(st);
  }
  function discount(st) { return 1 - 0.03 * L(st, 'discount'); }
  function staffCost(st, i, n) {
    n = n || 1;
    const owned = st.staff[i];
    const b = STAFF[i].base * Math.pow(STAFF_GROWTH, owned) * discount(st);
    return b * (Math.pow(STAFF_GROWTH, n) - 1) / (STAFF_GROWTH - 1);
  }
  function staffMaxAffordable(st, i) {
    const b = STAFF[i].base * Math.pow(STAFF_GROWTH, st.staff[i]) * discount(st);
    if (st.money < b) return 0;
    return Math.floor(Math.log(st.money * (STAFF_GROWTH - 1) / b + 1) / Math.log(STAFF_GROWTH));
  }
  function staffVisible(st, i) {
    if (i === 0) return true;
    return st.staff[i] > 0 || st.staff[i - 1] > 0 || st.runEarned >= STAFF[i].base * 0.5;
  }
  function upgradeVisible(st, u) {
    if (st.ups[u.id]) return false;
    if (!u.req(st)) return false;
    if (u.type === 'staff') return true;
    return st.runEarned >= u.cost * 0.15;
  }
  function availableUpgrades(st) {
    return UPGRADES.filter((u) => upgradeVisible(st, u)).sort((a, b) => a.cost - b.cost);
  }
  function vipIntervalMult(st) {
    let m = Math.pow(0.85, ['v0', 'v1', 'v2', 'v3'].filter((k) => st.ups[k]).length);
    m *= Math.max(0.2, 1 - 0.08 * L(st, 'vip'));
    return m;
  }
  function vipDurMult(st) {
    return Math.pow(1.2, ['v0', 'v1', 'v2', 'v3'].filter((k) => st.ups[k]).length) * (1 + 0.1 * L(st, 'vip'));
  }
  function nextRecipeCost(st) { return st.recipes < RECIPES.length ? RECIPES[st.recipes].cost : Infinity; }
  function potentialStars(st) { return Math.floor(Math.cbrt(st.allTime / STAR_DIV)); }
  function starsGain(st) { return Math.max(0, potentialStars(st) - st.starsTotal); }
  function nextStarAt(st) { const p = potentialStars(st) + 1; return p * p * p * STAR_DIV; }
  function legacyCost(st, id) { const l = LEGACY_BY_ID[id]; return Math.ceil(l.base * Math.pow(l.growth, L(st, id))); }
  function offlineRate(st) { return Math.min(1, 0.25 + 0.1 * L(st, 'offline')); }
  function offlineCapHours(st) { return 2 + 2 * L(st, 'offline'); }

  // ───────────── 액션 ─────────────
  function earn(st, v) { st.money += v; st.runEarned += v; st.allTime += v; }
  function doClick(st) {
    const v = clickValue(st);
    earn(st, v); st.clickEarned += v; st.clicks++; st.totalClicks++;
    return v;
  }
  function buyStaff(st, i, n) {
    if (n === 'max') n = staffMaxAffordable(st, i);
    if (!n || n < 1) return false;
    const c = staffCost(st, i, n);
    if (st.money < c) return false;
    st.money -= c; st.staff[i] += n;
    return true;
  }
  function buyUpgrade(st, id) {
    const u = UPG_BY_ID[id];
    if (!u || st.ups[id] || !u.req(st) || st.money < u.cost) return false;
    st.money -= u.cost; st.ups[id] = 1;
    return true;
  }
  function buyRecipe(st) {
    const c = nextRecipeCost(st);
    if (st.money < c) return false;
    st.money -= c; st.recipes++;
    return true;
  }
  function buyLegacy(st, id) {
    const l = LEGACY_BY_ID[id];
    if (L(st, id) >= l.max) return false;
    const c = legacyCost(st, id);
    if (st.stars < c) return false;
    st.stars -= c; st.legacy[id] = L(st, id) + 1;
    return true;
  }
  function prestige(st) {
    const g = starsGain(st);
    if (g < 1) return false;
    st.stars += g; st.starsTotal += g; st.prestiges++;
    st.money = L(st, 'seed') > 0 ? 100 * Math.pow(10, L(st, 'seed')) : 0;
    st.runEarned = 0; st.clicks = 0; st.runTime = 0;
    st.staff = STAFF.map(() => 0);
    const kit = L(st, 'staffkit');
    for (let i = 0; i < Math.min(kit, STAFF.length); i++) st.staff[i] = Math.max(0, (kit - i) * 10);
    st.ups = {};
    st.recipes = Math.min(RECIPES.length, 1 + L(st, 'keep'));
    st.buffs = []; st.vipTimer = 30;
    return g;
  }
  function addBuff(st, eff) {
    const dur = eff.dur * vipDurMult(st);
    st.buffs = st.buffs.filter((b) => b.id !== eff.id);
    st.buffs.push({ id: eff.id, name: eff.name, prod: eff.prod, click: eff.click, left: dur, dur });
  }
  function rollVip(rng) {
    rng = rng || Math.random;
    const tot = VIP_EFFECTS.reduce((a, e) => a + e.weight, 0);
    let r = rng() * tot;
    for (const e of VIP_EFFECTS) { r -= e.weight; if (r <= 0) return e; }
    return VIP_EFFECTS[0];
  }
  function applyVip(st, eff) {
    st.vipClicks++; st.vipTotal++;
    if (eff.id === 'tip') {
      const v = Math.min(st.money * 0.15, cps(st) * 900) + 13 + clickValue(st) * 10;
      earn(st, v);
      return v;
    }
    addBuff(st, eff);
    return 0;
  }
  function tick(st, dt) {
    st.playTime += dt; st.runTime += dt;
    const auto = L(st, 'auto');
    if (auto) { const v = clickValue(st) * auto * dt; earn(st, v); st.clickEarned += v; }
    earn(st, cps(st) * dt);
    st.buffs.forEach((b) => (b.left -= dt));
    st.buffs = st.buffs.filter((b) => b.left > 0);
    st._cps = baseCps(st);
  }
  function checkAch(st) {
    const got = [];
    for (const a of ACH) if (!st.ach[a.id] && a.check(st)) { st.ach[a.id] = 1; got.push(a); }
    return got;
  }

  const API = {
    STAFF, UPGRADES, UPG_BY_ID, RECIPES, RECIPE_MULT, TIERS, LEGACY, LEGACY_BY_ID, VIP_EFFECTS, ACH, ACH_BONUS, TIER_BONUS,
    newState, migrate, staffMult, globalMult, staffUnitCps, baseCps, cps, clickValue, clickMult, clickPct,
    staffCost, staffMaxAffordable, staffVisible, upgradeVisible, availableUpgrades, nextRecipeCost,
    potentialStars, starsGain, nextStarAt, legacyCost, offlineRate, offlineCapHours, vipIntervalMult, vipDurMult,
    tierIndex, achCount, starBonus, prodBuff, clickBuff,
    earn, doClick, buyStaff, buyUpgrade, buyRecipe, buyLegacy, prestige, rollVip, applyVip, tick, checkAch, L,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.FF = API;
})(this);
