/* 푸드 팩토리 - 그림(SVG) 라이브러리. 모든 그림은 같은 스타일: 굵은 갈색 외곽선 + 플랫 컬러 + 하이라이트 */
(function (root) {
  'use strict';
  const O = '#3a2a22';
  const S = `stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const S2 = `stroke="${O}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const HL = (x, y, rx, ry, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".55" transform="rotate(${rot || -30} ${x} ${y})"/>`;
  const wrap = (inner) => `<svg class="art" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

  // ───────────── 사람 캐릭터 ─────────────
  const SKINS = ['#ffd8b5', '#f5c29a', '#e0a77a', '#b97b52', '#8a5636', '#ffe3c8'];
  const HAIRS = ['#3b2a20', '#1f1a18', '#7a4a26', '#c98a3c', '#e8c76a', '#b0b0b0', '#a0412d', '#5b3a8a'];
  const SHIRTS = ['#ff7a5c', '#4aa3df', '#6cc070', '#f6c343', '#b57edc', '#ff9fc2', '#4f5d75', '#2bb3a3'];

  function hair(style, c) {
    switch (style) {
      case 'short': return `<path d="M26 46 Q24 18 50 17 Q76 18 74 46 Q70 30 54 29 Q44 34 30 32 Q27 38 26 46Z" fill="${c}" ${S}/>`;
      case 'long': return `<path d="M25 70 Q20 40 28 26 Q40 14 56 16 Q78 20 76 44 L76 70 Q70 66 70 50 Q68 32 50 31 Q32 32 31 50 Q30 66 25 70Z" fill="${c}" ${S}/>`;
      case 'bun': return `<circle cx="50" cy="15" r="9" fill="${c}" ${S}/><path d="M26 46 Q24 20 50 20 Q76 20 74 46 Q66 30 50 30 Q34 30 26 46Z" fill="${c}" ${S}/>`;
      case 'spiky': return `<path d="M26 44 L24 26 L34 30 L36 16 L46 26 L52 12 L58 26 L68 16 L68 30 L78 26 L74 44 Q66 32 50 31 Q34 32 26 44Z" fill="${c}" ${S}/>`;
      case 'slick': return `<path d="M26 44 Q24 18 52 18 Q78 20 74 42 Q66 26 46 30 Q34 32 26 44Z" fill="${c}" ${S}/><path d="M40 22 Q52 20 66 28" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/>`;
      case 'curly': return `<g fill="${c}" ${S}><circle cx="32" cy="32" r="9"/><circle cx="42" cy="23" r="9"/><circle cx="56" cy="22" r="9"/><circle cx="68" cy="31" r="9"/><circle cx="26" cy="42" r="6"/><circle cx="74" cy="42" r="6"/></g>`;
      case 'pony': return `<path d="M72 30 Q90 36 82 60 Q78 48 72 42Z" fill="${c}" ${S}/><path d="M26 46 Q24 18 50 17 Q76 18 74 46 Q68 30 50 30 Q32 30 26 46Z" fill="${c}" ${S}/>`;
      default: return '';
    }
  }
  function eyes(type) {
    switch (type) {
      case 'happy': return `<path d="M37 47 Q41 42 45 47 M55 47 Q59 42 63 47" fill="none" ${S}/>`;
      case 'glasses': return `<g fill="#cfe9ff" fill-opacity=".5" ${S2}><circle cx="41" cy="47" r="7"/><circle cx="59" cy="47" r="7"/></g><path d="M48 47 h4" ${S2}/><circle cx="41" cy="47" r="2.6" fill="${O}"/><circle cx="59" cy="47" r="2.6" fill="${O}"/>`;
      case 'shades': return `<path d="M31 42 h38 v4 q-2 9 -10 9 q-7 0 -8 -7 h-2 q-1 7 -8 7 q-8 0 -10 -9Z" fill="#222" ${S2}/><path d="M35 45 l6 0" stroke="#fff" stroke-width="2" opacity=".6"/>`;
      case 'goggles': return `<path d="M24 46 h52" stroke="#555" stroke-width="5"/><g fill="#9be7ff" ${S2}><circle cx="40" cy="46" r="8"/><circle cx="60" cy="46" r="8"/></g><circle cx="38" cy="44" r="2.5" fill="#fff"/><circle cx="58" cy="44" r="2.5" fill="#fff"/>`;
      case 'monocle': return `<ellipse cx="41" cy="47" rx="2.6" ry="3.2" fill="${O}"/><circle cx="59" cy="47" r="7" fill="#fff" fill-opacity=".3" ${S2}/><ellipse cx="59" cy="47" rx="2.6" ry="3.2" fill="${O}"/><path d="M65 51 Q68 62 64 70" fill="none" stroke="#c9a227" stroke-width="1.5"/>`;
      case 'wink': return `<ellipse cx="41" cy="47" rx="3" ry="3.6" fill="${O}"/><circle cx="42" cy="45.6" r="1" fill="#fff"/><path d="M55 47 Q59 43 63 47" fill="none" ${S}/>`;
      default: return `<ellipse cx="41" cy="47" rx="3" ry="3.6" fill="${O}"/><ellipse cx="59" cy="47" rx="3" ry="3.6" fill="${O}"/><circle cx="42" cy="45.6" r="1.1" fill="#fff"/><circle cx="60" cy="45.6" r="1.1" fill="#fff"/>`;
    }
  }
  function mouth(type) {
    switch (type) {
      case 'open': return `<path d="M43 56 Q50 66 57 56Z" fill="#c0392b" ${S2}/>`;
      case 'mustache': return `<path d="M38 58 Q44 52 50 56 Q56 52 62 58 Q56 60 50 58 Q44 60 38 58Z" fill="#3b2a20" ${S2}/><path d="M46 62 Q50 64 54 62" fill="none" ${S2}/>`;
      case 'smirk': return `<path d="M45 58 Q52 61 57 55" fill="none" ${S}/>`;
      case 'o': return `<ellipse cx="50" cy="59" rx="3" ry="3.5" fill="#c0392b" ${S2}/>`;
      default: return `<path d="M44 56 Q50 62 56 56" fill="none" ${S}/>`;
    }
  }
  function hat(type, c) {
    switch (type) {
      case 'toque': return `<path d="M32 30 Q22 22 30 12 Q36 2 46 8 Q52 0 60 6 Q72 2 72 14 Q80 22 68 30Z" fill="#fff" ${S}/><rect x="31" y="26" width="38" height="9" rx="2" fill="#fff" ${S}/>`;
      case 'tallToque': return `<path d="M33 28 Q22 18 30 6 Q36 -4 46 0 Q52 -6 60 0 Q72 -4 72 8 Q80 18 67 28Z" fill="#fff" ${S}/><rect x="31" y="24" width="38" height="11" rx="2" fill="#fff" ${S}/>`;
      case 'starToque': return hat('tallToque') + star(50, 14, 7, '#f6c343');
      case 'pinkToque': return `<path d="M32 30 Q22 22 30 12 Q36 2 46 8 Q52 0 60 6 Q72 2 72 14 Q80 22 68 30Z" fill="#ffc6dc" ${S}/><rect x="31" y="26" width="38" height="9" rx="2" fill="#ffc6dc" ${S}/>`;
      case 'cap': return `<path d="M27 36 Q27 16 50 16 Q73 16 73 36Z" fill="${c || '#e74c3c'}" ${S}/><path d="M70 34 Q86 34 88 40 L70 40Z" fill="${c || '#e74c3c'}" ${S}/><circle cx="50" cy="16" r="3" fill="${O}"/>`;
      case 'bandana': return `<path d="M26 36 Q26 18 50 18 Q74 18 74 36Z" fill="${c || '#3498db'}" ${S}/><g fill="#fff" opacity=".8"><circle cx="40" cy="27" r="2"/><circle cx="52" cy="23" r="2"/><circle cx="62" cy="29" r="2"/></g><path d="M73 32 l10 -4 l-2 10Z" fill="${c || '#3498db'}" ${S2}/>`;
      case 'crown': return `<path d="M30 30 L28 10 L39 20 L50 6 L61 20 L72 10 L70 30Z" fill="#f6c343" ${S}/><circle cx="50" cy="20" r="3.5" fill="#e74c3c" ${S2}/><circle cx="38" cy="25" r="2.5" fill="#3498db"/><circle cx="62" cy="25" r="2.5" fill="#2ecc71"/>`;
      case 'tiara': return `<path d="M32 30 Q50 14 68 30 Q60 24 50 24 Q40 24 32 30Z" fill="#dfe6ee" ${S2}/><path d="M44 24 L50 12 L56 24Z" fill="#dfe6ee" ${S2}/><circle cx="50" cy="19" r="2.5" fill="#ff6fa8"/>`;
      case 'top': return `<rect x="34" y="2" width="32" height="26" rx="2" fill="#222" ${S}/><rect x="34" y="20" width="32" height="5" fill="#c0392b"/><path d="M24 30 h52" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M24 30 h52" stroke="#222" stroke-width="3" stroke-linecap="round"/>`;
      case 'wizard': return `<path d="M24 34 Q50 26 76 34 L56 -2 Q50 4 50 10 Z" fill="${c || '#5b3a8a'}" ${S}/>${star(54, 18, 4, '#f6c343')}<circle cx="44" cy="26" r="2" fill="#f6c343"/>`;
      case 'helmet': return `<path d="M24 42 Q24 14 50 14 Q76 14 76 42 L76 46 L24 46Z" fill="${c || '#f1c40f'}" ${S}/><path d="M28 36 h44" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="26" y="40" width="48" height="8" rx="3" fill="#333" ${S2}/>`;
      case 'beret': return `<ellipse cx="48" cy="24" rx="26" ry="9" fill="${c || '#c0392b'}" ${S}/><circle cx="50" cy="15" r="2.5" fill="${O}"/>`;
      case 'hood': return `<path d="M22 60 Q16 12 50 12 Q84 12 78 60 Q72 34 50 32 Q28 34 22 60Z" fill="${c || '#4f5d75'}" ${S}/>`;
      default: return '';
    }
  }
  function star(cx, cy, r, fill) {
    let p = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      p += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return `<path d="${p}Z" fill="${fill}" ${S2}/>`;
  }
  const ACC = {
    sponge: `<rect x="68" y="76" width="22" height="14" rx="4" fill="#f9e14b" ${S}/><circle cx="74" cy="81" r="1.6" fill="#d4b20f"/><circle cx="83" cy="85" r="1.6" fill="#d4b20f"/><g fill="#bfe9ff" ${S2}><circle cx="70" cy="70" r="4"/><circle cx="79" cy="66" r="3"/></g>`,
    tray: `<ellipse cx="78" cy="74" rx="18" ry="5" fill="#d0d6dd" ${S}/><path d="M68 72 Q78 56 88 72Z" fill="#eef2f5" ${S2}/><circle cx="78" cy="61" r="2" fill="${O}"/>`,
    knife: `<path d="M74 92 L72 78 L76 78Z" fill="#7a4a26" ${S2}/><path d="M72 79 L70 58 Q80 62 78 79Z" fill="#dfe6ee" ${S2}/>`,
    whisk: `<path d="M80 96 L80 80" stroke="#7a4a26" stroke-width="5" stroke-linecap="round"/><path d="M80 80 Q68 66 80 56 Q92 66 80 80Z M80 80 Q74 66 80 56 Q86 66 80 80Z" fill="none" stroke="#9aa5b1" stroke-width="2.4"/>`,
    cupcake: `<path d="M70 82 L74 96 L88 96 L92 82Z" fill="#ff9fc2" ${S}/><path d="M68 82 Q68 68 81 68 Q94 68 94 82Z" fill="#fff4e0" ${S}/><circle cx="81" cy="66" r="3.5" fill="#e74c3c" ${S2}/>`,
    wine: `<path d="M72 60 h16 q0 14 -8 15 q-8 -1 -8 -15Z" fill="#fff" fill-opacity=".6" ${S2}/><path d="M73 66 h14 q-1 8 -7 9 q-6 -1 -7 -9Z" fill="#8e1b3a"/><path d="M80 75 v14 M73 90 h14" ${S}/>`,
    box: `<rect x="62" y="66" width="30" height="26" rx="3" fill="#e74c3c" ${S}/><path d="M62 74 h30" stroke="#fff" stroke-width="2"/><circle cx="77" cy="83" r="5" fill="#fff"/>`,
    clipboard: `<rect x="66" y="64" width="24" height="30" rx="3" fill="#c98a3c" ${S}/><rect x="70" y="70" width="16" height="20" fill="#fff"/><path d="M72 76 h12 M72 81 h12 M72 86 h8" stroke="${O}" stroke-width="1.5"/><rect x="73" y="61" width="10" height="5" rx="1" fill="#9aa5b1" ${S2}/>`,
    flask: `<path d="M74 58 h10 v10 l10 20 q2 6 -4 6 h-22 q-6 0 -4 -6 l10 -20Z" fill="#fff" fill-opacity=".6" ${S2}/><path d="M68 84 l4 -8 h14 l4 8 q1 4 -3 4 h-16 q-4 0 -3 -4Z" fill="#2ecc71"/><circle cx="80" cy="78" r="2" fill="#fff"/>`,
    clock: `<circle cx="80" cy="78" r="13" fill="#f6c343" ${S}/><circle cx="80" cy="78" r="9" fill="#fff" ${S2}/><path d="M80 78 v-6 M80 78 l4 3" ${S2}/>`,
    star: star(80, 78, 12, '#f6c343'),
    tie: `<path d="M47 68 L53 68 L55 74 L50 92 L45 74Z" fill="#c0392b" ${S2}/>`,
    bow: `<path d="M40 66 L50 70 L60 66 L60 76 L50 72 L40 76Z" fill="#222" ${S2}/>`,
    heart: `<path d="M80 92 Q64 80 68 70 Q72 62 80 70 Q88 62 92 70 Q96 80 80 92Z" fill="#ff6f91" ${S2}/>`,
    bag: `<rect x="66" y="72" width="26" height="20" rx="4" fill="#c98a3c" ${S}/><path d="M72 72 Q72 62 79 62 Q86 62 86 72" fill="none" ${S}/>`,
    camera: `<rect x="64" y="72" width="30" height="20" rx="4" fill="#555" ${S}/><circle cx="79" cy="82" r="6" fill="#9be7ff" ${S2}/><rect x="68" y="68" width="8" height="5" fill="#555" ${S2}/>`,
    cane: `<path d="M84 98 L84 70 Q84 62 77 62 Q72 62 72 67" fill="none" stroke="#7a4a26" stroke-width="5" stroke-linecap="round"/>`,
    balloon: `<path d="M84 96 Q80 84 84 74" fill="none" ${S2}/><ellipse cx="84" cy="64" rx="9" ry="11" fill="#ff6f91" ${S}/>`,
  };
  function person(o) {
    o = o || {};
    const skin = o.skin || SKINS[0], hc = o.hairColor || HAIRS[0], shirt = o.shirt || SHIRTS[0];
    let s = '';
    if (o.back) s += o.back;
    s += `<path d="M20 100 Q20 70 50 67 Q80 70 80 100Z" fill="${shirt}" ${S}/>`;
    if (o.apron) s += `<path d="M36 72 Q50 76 64 72 L66 100 L34 100Z" fill="${o.apron}" ${S2}/><path d="M42 84 h16" stroke="${O}" stroke-width="1.5" opacity=".5"/>`;
    if (o.coat) s += `<path d="M20 100 Q20 70 50 67 Q80 70 80 100Z" fill="${o.coat}" ${S}/><path d="M50 70 L50 100" ${S2}/><path d="M42 68 L50 80 L58 68" fill="${shirt}" ${S2}/>`;
    if (o.suit) s += `<path d="M20 100 Q20 70 50 67 Q80 70 80 100Z" fill="${o.suit}" ${S}/><path d="M40 68 L50 90 L60 68Z" fill="#fff" ${S2}/>`;
    if (o.neck) s += ACC[o.neck];
    if (o.hair === 'long') s += `<path d="M25 72 Q18 44 28 28 L72 28 Q82 44 75 72Z" fill="${hc}" ${S}/>`;
    s += `<circle cx="26" cy="48" r="5" fill="${skin}" ${S2}/><circle cx="74" cy="48" r="5" fill="${skin}" ${S2}/>`;
    s += `<circle cx="50" cy="45" r="24" fill="${skin}" ${S}/>`;
    s += `<circle cx="36" cy="54" r="4" fill="#ff8a8a" opacity=".45"/><circle cx="64" cy="54" r="4" fill="#ff8a8a" opacity=".45"/>`;
    s += eyes(o.eyes) + mouth(o.mouth);
    if (o.hair !== 'long') s += hair(o.hair || 'short', hc);
    else s += `<path d="M26 46 Q24 18 50 17 Q76 18 74 46 Q66 30 50 30 Q34 30 26 46Z" fill="${hc}" ${S}/>`;
    if (o.hat) s += hat(o.hat, o.hatColor);
    if (o.bubble) s += `<circle cx="50" cy="45" r="33" fill="#bfe9ff" fill-opacity=".35" ${S}/>${HL(36, 26, 8, 4)}`;
    if (o.acc) s += ACC[o.acc];
    return wrap(s);
  }

  // 특수 캐릭터
  function robot() {
    return wrap(`<path d="M50 4 v10" ${S}/><circle cx="50" cy="5" r="4" fill="#e74c3c" ${S2}/>
      <rect x="22" y="14" width="56" height="44" rx="12" fill="#b8c4cf" ${S}/>
      <rect x="30" y="24" width="40" height="22" rx="8" fill="#2c3e50" ${S2}/>
      <circle cx="41" cy="35" r="5" fill="#4ef0ff"/><circle cx="59" cy="35" r="5" fill="#4ef0ff"/>
      <rect x="15" y="30" width="7" height="14" rx="3" fill="#8e9aa6" ${S2}/><rect x="78" y="30" width="7" height="14" rx="3" fill="#8e9aa6" ${S2}/>
      <rect x="28" y="62" width="44" height="38" rx="8" fill="#b8c4cf" ${S}/><rect x="38" y="70" width="24" height="14" rx="3" fill="#2c3e50" ${S2}/>
      <circle cx="44" cy="77" r="2.5" fill="#2ecc71"/><circle cx="52" cy="77" r="2.5" fill="#f6c343"/><circle cx="60" cy="77" r="0"/>
      <path d="M72 72 Q90 70 88 56" fill="none" stroke="#8e9aa6" stroke-width="6" stroke-linecap="round"/><path d="M82 52 L88 46 L94 52" fill="none" ${S}/>${HL(34, 22, 6, 3)}`);
  }
  function alien() {
    return wrap(`<path d="M20 100 Q20 72 50 70 Q80 72 80 100Z" fill="#8e44ad" ${S}/>
      <path d="M38 22 L30 6 M62 22 L70 6" ${S}/><circle cx="30" cy="6" r="4" fill="#f6c343" ${S2}/><circle cx="70" cy="6" r="4" fill="#f6c343" ${S2}/>
      <ellipse cx="50" cy="44" rx="27" ry="26" fill="#7ee081" ${S}/>
      <ellipse cx="39" cy="44" rx="7" ry="10" fill="${O}"/><ellipse cx="61" cy="44" rx="7" ry="10" fill="${O}"/>
      <circle cx="37" cy="40" r="2.4" fill="#fff"/><circle cx="59" cy="40" r="2.4" fill="#fff"/><path d="M44 60 Q50 64 56 60" fill="none" ${S}/>${HL(34, 28, 7, 3.5)}`);
  }
  function factory() {
    return wrap(`<rect x="62" y="10" width="12" height="40" fill="#9aa5b1" ${S}/><rect x="62" y="16" width="12" height="5" fill="#e74c3c"/>
      <circle cx="70" cy="6" r="6" fill="#ddd" opacity=".9"/><circle cx="80" cy="2" r="5" fill="#ddd" opacity=".7"/>
      <path d="M10 92 L10 50 L30 38 L30 50 L50 38 L50 50 L70 38 L90 50 L90 92Z" fill="#f39c5a" ${S}/>
      <g fill="#ffe08a" ${S2}><rect x="18" y="60" width="12" height="10" rx="2"/><rect x="40" y="60" width="12" height="10" rx="2"/><rect x="62" y="60" width="12" height="10" rx="2"/></g>
      <rect x="40" y="76" width="20" height="16" fill="#7a4a26" ${S2}/>${star(80, 80, 7, '#fff')}`);
  }
  function portal() {
    return wrap(`<circle cx="50" cy="50" r="42" fill="#5b2a86" ${S}/><circle cx="50" cy="50" r="32" fill="#8e44ad"/><circle cx="50" cy="50" r="22" fill="#c56cf0"/><circle cx="50" cy="50" r="12" fill="#ffd6ff"/>
      <path d="M50 8 Q90 14 88 50 M92 50 Q86 90 50 92 M50 92 Q10 86 8 50 M8 50 Q14 10 50 8" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>
      ${star(30, 26, 5, '#f6c343')}${star(76, 74, 4, '#fff')}<circle cx="72" cy="24" r="2" fill="#fff"/><circle cx="22" cy="70" r="2" fill="#fff"/>`);
  }
  function ghost() {
    return wrap(`<path d="M22 96 L22 46 Q22 16 50 16 Q78 16 78 46 L78 96 L69 88 L60 96 L50 88 L40 96 L31 88Z" fill="#f4f6ff" ${S}/>
      <ellipse cx="40" cy="46" rx="4" ry="6" fill="${O}"/><ellipse cx="60" cy="46" rx="4" ry="6" fill="${O}"/><ellipse cx="50" cy="62" rx="5" ry="4" fill="${O}"/>${HL(34, 30, 7, 3.5)}`);
  }
  function dragon() {
    return wrap(`<path d="M18 100 Q18 70 50 66 Q82 70 82 100Z" fill="#27ae60" ${S}/><path d="M40 72 Q50 80 60 72 L60 100 L40 100Z" fill="#f6e58d" ${S2}/>
      <path d="M30 26 L26 8 L40 20Z M70 26 L74 8 L60 20Z" fill="#f6c343" ${S2}/>
      <ellipse cx="50" cy="44" rx="27" ry="24" fill="#2ecc71" ${S}/><ellipse cx="50" cy="56" rx="16" ry="10" fill="#7bed9f" ${S2}/>
      <circle cx="45" cy="54" r="1.8" fill="${O}"/><circle cx="55" cy="54" r="1.8" fill="${O}"/>
      <ellipse cx="38" cy="38" rx="4" ry="5" fill="${O}"/><ellipse cx="62" cy="38" rx="4" ry="5" fill="${O}"/><circle cx="39" cy="36" r="1.4" fill="#fff"/><circle cx="63" cy="36" r="1.4" fill="#fff"/>`);
  }
  function cat() {
    return wrap(`<path d="M20 100 Q20 72 50 68 Q80 72 80 100Z" fill="#f39c5a" ${S}/>
      <path d="M26 34 L24 8 L44 22Z M74 34 L76 8 L56 22Z" fill="#f39c5a" ${S}/><path d="M29 26 L28 14 L38 22Z M71 26 L72 14 L62 22Z" fill="#ffb8c6"/>
      <circle cx="50" cy="44" r="26" fill="#f6a96a" ${S}/><path d="M34 30 l6 4 M50 24 v6 M66 30 l-6 4" stroke="#c8692a" stroke-width="3" stroke-linecap="round"/>
      ${eyes('dot')}<path d="M47 54 L53 54 L50 57Z" fill="#ff6f91"/><path d="M50 57 Q46 62 42 59 M50 57 Q54 62 58 59" fill="none" ${S2}/>
      <path d="M22 52 h12 M22 58 h12 M66 52 h12 M66 58 h12" stroke="${O}" stroke-width="1.5"/>`);
  }

  // ───────────── 직원 ─────────────
  const STAFF_ART = {
    dish: () => person({ hair: 'short', hairColor: HAIRS[2], hat: 'bandana', hatColor: '#3498db', shirt: '#6cc070', apron: '#bfe9ff', acc: 'sponge', eyes: 'happy' }),
    server: () => person({ hair: 'pony', hairColor: HAIRS[1], hat: 'cap', hatColor: '#e74c3c', shirt: '#fff', apron: '#e74c3c', acc: 'tray', skin: SKINS[1] }),
    cook: () => person({ hair: 'short', hairColor: HAIRS[3], hat: 'toque', shirt: '#fff', neck: 'bow', acc: 'knife', mouth: 'open' }),
    head: () => person({ hair: 'short', hairColor: HAIRS[5], hat: 'tallToque', shirt: '#fff', mouth: 'mustache', acc: 'whisk', skin: SKINS[2] }),
    pastry: () => person({ hair: 'long', hairColor: HAIRS[4], hat: 'pinkToque', shirt: '#fff', apron: '#ff9fc2', acc: 'cupcake', eyes: 'wink' }),
    somm: () => person({ hair: 'slick', hairColor: HAIRS[1], suit: '#2c3e50', shirt: '#fff', neck: 'bow', acc: 'wine', mouth: 'smirk', skin: SKINS[1] }),
    rider: () => person({ hair: 'short', hat: 'helmet', hatColor: '#f1c40f', shirt: '#e67e22', acc: 'box', skin: SKINS[3], mouth: 'open' }),
    manager: () => person({ hair: 'slick', hairColor: HAIRS[0], suit: '#4f5d75', shirt: '#fff', neck: 'tie', eyes: 'glasses', acc: 'clipboard' }),
    robot: robot,
    star: () => person({ hair: 'spiky', hairColor: HAIRS[4], hat: 'starToque', shirt: '#fff', eyes: 'shades', mouth: 'smirk', neck: 'bow', acc: 'star', skin: SKINS[1] }),
    lab: () => person({ hair: 'curly', hairColor: HAIRS[5], coat: '#fff', shirt: '#4aa3df', eyes: 'goggles', mouth: 'o', acc: 'flask' }),
    factory: factory,
    space: () => person({ hair: 'short', hairColor: HAIRS[1], bubble: true, shirt: '#eceff1', acc: 'star', skin: SKINS[4], mouth: 'open' }),
    time: () => person({ hair: 'long', hairColor: HAIRS[5], hat: 'wizard', hatColor: '#2b4a8a', shirt: '#2b4a8a', acc: 'clock', mouth: 'mustache', eyes: 'monocle' }),
    dim: portal,
  };

  // ───────────── 음식 (메뉴) ─────────────
  const plateBase = `<ellipse cx="50" cy="76" rx="40" ry="12" fill="#fff" ${S}/><ellipse cx="50" cy="74" rx="30" ry="7" fill="#eef0f2"/>`;
  const FOOD = {
    egg: wrap(`<path d="M18 62 Q12 40 30 34 Q36 20 54 24 Q74 18 82 36 Q94 50 82 66 Q70 82 46 78 Q22 78 18 62Z" fill="#fff" ${S}/><circle cx="50" cy="52" r="15" fill="#ffb52f" ${S}/>${HL(45, 46, 5, 3)}`),
    onigiri: wrap(`<path d="M50 12 Q60 12 80 56 Q88 80 50 84 Q12 80 20 56 Q40 12 50 12Z" fill="#fff" ${S}/><rect x="32" y="58" width="36" height="26" rx="3" fill="#1e3a2a" ${S}/><circle cx="44" cy="40" r="1.5" fill="${O}"/><circle cx="56" cy="40" r="1.5" fill="${O}"/><path d="M46 46 Q50 49 54 46" fill="none" ${S2}/>${HL(38, 28, 6, 3)}`),
    ramen: wrap(`<path d="M30 30 Q40 18 36 6 M50 30 Q58 18 52 4 M68 30 Q78 18 72 8" fill="none" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/><ellipse cx="50" cy="48" rx="40" ry="12" fill="#e8a33a" ${S}/><path d="M24 48 Q34 40 44 48 Q54 56 64 48 Q72 42 78 48" fill="none" stroke="#ffe08a" stroke-width="4"/><circle cx="66" cy="44" r="7" fill="#fff" ${S2}/><circle cx="66" cy="44" r="3.5" fill="#ffb52f"/><path d="M30 42 l10 -4" stroke="#2e7d32" stroke-width="4" stroke-linecap="round"/><path d="M10 48 Q12 86 50 88 Q88 86 90 48" fill="#e74c3c" ${S}/><path d="M24 64 h52" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/><path d="M78 6 L58 44 M88 10 L64 46" ${S}/>`),
    hotdog: wrap(`<path d="M12 56 Q10 36 30 40 L74 40 Q92 36 88 56 Q90 76 70 72 L30 72 Q10 76 12 56Z" fill="#e8a33a" ${S}/><rect x="8" y="46" width="84" height="16" rx="8" fill="#c0392b" ${S}/><path d="M18 52 Q26 46 34 52 Q42 58 50 52 Q58 46 66 52 Q74 58 82 52" fill="none" stroke="#f6c343" stroke-width="3.5" stroke-linecap="round"/>${HL(24, 50, 5, 2)}`),
    skewer: wrap(`<path d="M50 96 L50 20" stroke="#c98a3c" stroke-width="5" stroke-linecap="round"/><g fill="#e74c3c" ${S}><rect x="34" y="16" width="32" height="18" rx="9"/><rect x="34" y="38" width="32" height="18" rx="9"/><rect x="34" y="60" width="32" height="18" rx="9"/></g><g fill="#fff" opacity=".7"><circle cx="44" cy="23" r="2"/><circle cx="56" cy="47" r="2"/><circle cx="44" cy="68" r="2"/></g><path d="M40 30 l6 -6 M54 52 l6 -6 M40 74 l6 -6" stroke="#fff" stroke-width="2" opacity=".6"/>`),
    burger: wrap(`<path d="M14 46 Q14 14 50 14 Q86 14 86 46Z" fill="#e8a33a" ${S}/><g fill="#fff"><ellipse cx="36" cy="28" rx="2.5" ry="1.4"/><ellipse cx="54" cy="22" rx="2.5" ry="1.4"/><ellipse cx="66" cy="32" rx="2.5" ry="1.4"/></g><path d="M10 50 Q20 44 30 52 Q40 44 50 52 Q60 44 70 52 Q80 44 90 50 L88 56 L12 56Z" fill="#6cc070" ${S2}/><path d="M12 56 L88 56 L82 64 L18 64Z" fill="#f6c343" ${S2}/><rect x="12" y="62" width="76" height="12" rx="6" fill="#7a3b1e" ${S}/><path d="M14 74 Q14 88 50 88 Q86 88 86 74Z" fill="#e8a33a" ${S}/>${HL(32, 24, 7, 3)}`),
    pizza: wrap(`<path d="M50 92 L10 20 Q50 2 90 20Z" fill="#f6c343" ${S}/><path d="M10 20 Q50 2 90 20 L86 28 Q50 12 14 28Z" fill="#e8a33a" ${S2}/><g fill="#c0392b" ${S2}><circle cx="40" cy="38" r="7"/><circle cx="62" cy="40" r="7"/><circle cx="50" cy="62" r="6"/></g><g fill="#2e7d32"><circle cx="54" cy="30" r="2.5"/><circle cx="36" cy="54" r="2.5"/><circle cx="64" cy="56" r="2.5"/></g>`),
    taco: wrap(`<path d="M8 76 Q8 28 50 28 Q92 28 92 76Z" fill="#f6c343" ${S}/><path d="M16 66 Q22 40 34 44 Q40 32 52 40 Q62 30 70 42 Q84 40 84 66" fill="#6cc070" ${S2}/><g fill="#e74c3c" ${S2}><circle cx="34" cy="52" r="5"/><circle cx="60" cy="48" r="5"/></g><path d="M40 56 Q48 50 56 58 Q66 52 72 60" fill="none" stroke="#7a3b1e" stroke-width="6" stroke-linecap="round"/><path d="M8 76 Q8 28 50 28 Q92 28 92 76" fill="none" ${S}/>`),
    curry: wrap(`${plateBase}<ellipse cx="50" cy="64" rx="40" ry="14" fill="#fff" ${S}/><path d="M16 64 Q20 52 40 54 Q46 62 40 70 Q24 74 16 64Z" fill="#fff" ${S2}/><path d="M42 54 Q70 48 84 62 Q80 74 56 74 Q40 72 42 54Z" fill="#e8962a" ${S2}/><g fill="#f39c5a" ${S2}><rect x="56" y="58" width="8" height="7" rx="2"/><rect x="68" y="62" width="8" height="7" rx="2"/></g><circle cx="52" cy="66" r="3" fill="#6cc070"/>`),
    sushi: wrap(`<rect x="10" y="70" width="80" height="12" rx="4" fill="#c98a3c" ${S}/><g><rect x="16" y="46" width="30" height="20" rx="8" fill="#fff" ${S}/><path d="M12 48 Q30 34 50 46 L48 52 Q30 42 14 54Z" fill="#ff8a5c" ${S}/><path d="M22 44 l6 6 M32 41 l5 7" stroke="#fff" stroke-width="2"/></g><g><rect x="54" y="46" width="30" height="20" rx="8" fill="#fff" ${S}/><path d="M50 48 Q68 36 88 46 L86 52 Q68 44 52 54Z" fill="#f6c343" ${S}/><rect x="64" y="44" width="8" height="22" fill="#1e3a2a"/></g>`),
    steak: wrap(`${plateBase}<path d="M18 52 Q14 30 40 28 Q60 22 76 34 Q90 46 80 62 Q68 74 44 70 Q22 68 18 52Z" fill="#a0412d" ${S}/><path d="M28 46 Q44 36 70 44" fill="none" stroke="#6e2a1c" stroke-width="4" stroke-linecap="round"/><path d="M30 56 Q48 48 72 56" fill="none" stroke="#6e2a1c" stroke-width="4" stroke-linecap="round"/><ellipse cx="62" cy="50" rx="5" ry="4" fill="#fff" ${S2}/><path d="M80 58 Q90 52 92 64" fill="none" stroke="#6cc070" stroke-width="5" stroke-linecap="round"/>`),
    lobster: wrap(`<path d="M50 30 Q36 30 36 52 Q36 78 50 90 Q64 78 64 52 Q64 30 50 30Z" fill="#e74c3c" ${S}/><path d="M38 56 h24 M38 66 h24 M40 76 h20" stroke="#a0262a" stroke-width="2"/><path d="M38 36 Q20 30 18 14" fill="none" stroke="#e74c3c" stroke-width="5"/><path d="M62 36 Q80 30 82 14" fill="none" stroke="#e74c3c" stroke-width="5"/><path d="M10 16 Q16 2 26 10 L20 16 L28 18 Q22 30 10 16Z M90 16 Q84 2 74 10 L80 16 L72 18 Q78 30 90 16Z" fill="#e74c3c" ${S}/><circle cx="44" cy="36" r="3" fill="${O}"/><circle cx="56" cy="36" r="3" fill="${O}"/><path d="M44 30 Q40 10 30 4 M56 30 Q60 10 70 4" fill="none" ${S2}/>`),
    dumpling: wrap(`<ellipse cx="50" cy="78" rx="42" ry="12" fill="#c98a3c" ${S}/><path d="M14 70 Q14 40 50 40 Q86 40 86 70Z" fill="#fff6e6" ${S}/><path d="M24 50 Q30 40 36 50 Q42 38 50 48 Q58 38 64 50 Q70 40 76 50" fill="none" ${S2}/><path d="M50 20 Q44 30 50 36 M64 16 Q58 28 64 34" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`),
    paella: wrap(`<path d="M2 58 h12 M86 58 h12" stroke="${O}" stroke-width="6" stroke-linecap="round"/><ellipse cx="50" cy="58" rx="38" ry="18" fill="#555" ${S}/><ellipse cx="50" cy="55" rx="32" ry="13" fill="#f6c343"/><g fill="#e74c3c" ${S2}><path d="M30 52 q6 -8 12 0 q-6 4 -12 0Z"/><path d="M58 60 q6 -8 12 0 q-6 4 -12 0Z"/></g><g fill="#2c3e50" ${S2}><ellipse cx="52" cy="48" rx="6" ry="3.5"/><ellipse cx="38" cy="62" rx="6" ry="3.5"/></g><g fill="#6cc070"><circle cx="64" cy="48" r="2.5"/><circle cx="46" cy="58" r="2.5"/></g><path d="M70 54 l8 -4 l-2 8Z" fill="#fff59d" ${S2}/>`),
    fondue: wrap(`<path d="M50 4 L50 34" stroke="#9aa5b1" stroke-width="3"/><circle cx="50" cy="34" r="7" fill="#e8a33a" ${S}/><path d="M14 46 Q14 84 50 84 Q86 84 86 46Z" fill="#c0392b" ${S}/><ellipse cx="50" cy="46" rx="36" ry="8" fill="#ffd54f" ${S}/><path d="M26 46 q2 10 6 0 M60 46 q2 12 6 0" fill="#ffd54f" ${S2}/><path d="M30 84 L24 96 M70 84 L76 96" ${S}/><path d="M36 96 Q50 88 64 96" fill="#f39c12" ${S2}/>`),
    cake: wrap(`<rect x="18" y="60" width="64" height="26" rx="4" fill="#fff6f0" ${S}/><rect x="28" y="38" width="44" height="22" rx="4" fill="#fff6f0" ${S}/><rect x="38" y="20" width="24" height="18" rx="3" fill="#fff6f0" ${S}/><path d="M18 66 q8 8 16 0 q8 8 16 0 q8 8 16 0 q8 8 16 0" fill="none" stroke="#ff9fc2" stroke-width="3"/><path d="M28 44 q7 7 14 0 q8 7 16 0 q7 7 14 0" fill="none" stroke="#ff9fc2" stroke-width="3"/><path d="M44 20 Q50 6 56 20" fill="#ff6f91" ${S2}/><circle cx="50" cy="12" r="3" fill="#ff6f91"/>`),
    mooncake: wrap(`<circle cx="50" cy="52" r="38" fill="#d48a3a" ${S}/><circle cx="50" cy="52" r="28" fill="#e8a33a" ${S2}/>${star(50, 52, 14, '#f6c343')}<g fill="#c0752a"><circle cx="50" cy="18" r="3"/><circle cx="50" cy="86" r="3"/><circle cx="16" cy="52" r="3"/><circle cx="84" cy="52" r="3"/></g>${HL(34, 30, 7, 3)}`),
    parfait: wrap(`<path d="M26 26 h48 l-8 44 h-32Z" fill="#fff" fill-opacity=".6" ${S}/><path d="M28 34 h44 l-2 10 h-40Z" fill="#ff9fc2"/><path d="M30 44 h40 l-2 10 h-36Z" fill="#fff6e6"/><path d="M32 54 h36 l-2 14 h-32Z" fill="#8e44ad"/><path d="M50 70 v14 M36 88 h28" ${S}/><path d="M24 26 Q30 8 50 12 Q70 8 76 26Z" fill="#fff" ${S}/><circle cx="50" cy="8" r="5" fill="#e74c3c" ${S2}/>${star(30, 16, 5, '#f6c343')}${star(72, 14, 4, '#9be7ff')}`),
    bento: wrap(`<rect x="8" y="24" width="84" height="62" rx="8" fill="#c0392b" ${S}/><rect x="14" y="30" width="40" height="50" rx="4" fill="#fff" ${S2}/><rect x="58" y="30" width="28" height="23" rx="4" fill="#fff6e6" ${S2}/><rect x="58" y="57" width="28" height="23" rx="4" fill="#e8f5e9" ${S2}/><circle cx="34" cy="55" r="6" fill="#e74c3c"/><path d="M62 38 h20 M62 44 h20" stroke="#f6c343" stroke-width="4"/><g fill="#6cc070"><circle cx="66" cy="68" r="4"/><circle cx="76" cy="66" r="4"/></g>${star(30, 40, 5, '#f6c343')}`),
    feast: wrap(`<ellipse cx="50" cy="80" rx="44" ry="10" fill="#d4af37" ${S}/><path d="M12 76 Q12 26 50 24 Q88 26 88 76Z" fill="#f6c343" ${S}/><path d="M24 60 Q26 40 44 34" fill="none" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/><circle cx="50" cy="20" r="6" fill="#d4af37" ${S}/><path d="M34 14 L32 2 L41 8 L50 0 L59 8 L68 2 L66 14Z" fill="#f6c343" ${S2}/><circle cx="50" cy="56" r="5" fill="#e74c3c" ${S2}/>`),
  };
  const RECIPE_ART = ['egg', 'onigiri', 'ramen', 'hotdog', 'skewer', 'burger', 'pizza', 'taco', 'curry', 'sushi', 'steak', 'lobster', 'dumpling', 'paella', 'fondue', 'cake', 'mooncake', 'parfait', 'bento', 'feast'];

  // ───────────── 아이콘 ─────────────
  const ICON = {
    coin: wrap(`<circle cx="50" cy="50" r="40" fill="#f6c343" ${S}/><circle cx="50" cy="50" r="30" fill="#ffd96b" stroke="#d4a017" stroke-width="3"/><text x="50" y="64" text-anchor="middle" font-size="40" font-weight="900" fill="#b8860b" font-family="sans-serif">₩</text>${HL(34, 30, 8, 4)}`),
    star: wrap(star(50, 52, 44, '#f6c343') + HL(40, 36, 7, 3.5)),
    trophy: wrap(`<path d="M30 14 h40 v20 q0 26 -20 28 q-20 -2 -20 -28Z" fill="#f6c343" ${S}/><path d="M30 22 q-18 0 -14 14 q4 10 16 8 M70 22 q18 0 14 14 q-4 10 -16 8" fill="none" ${S}/><rect x="44" y="62" width="12" height="12" fill="#e0a92b" ${S2}/><rect x="30" y="74" width="40" height="14" rx="3" fill="#7a4a26" ${S}/>${HL(40, 26, 6, 3)}`),
    people: wrap(`<circle cx="34" cy="36" r="13" fill="#ffd8b5" ${S}/><path d="M12 80 Q12 56 34 54 Q56 56 56 80Z" fill="#4aa3df" ${S}/><circle cx="66" cy="40" r="13" fill="#f5c29a" ${S}/><path d="M44 86 Q44 62 66 60 Q88 62 88 86Z" fill="#ff7a5c" ${S}/><path d="M22 32 Q22 20 34 20 Q46 20 46 32 Q40 26 34 27 Q28 26 22 32Z" fill="#3b2a20" ${S2}/><path d="M54 36 Q54 24 66 24 Q78 24 78 36 Q72 30 66 31 Q60 30 54 36Z" fill="#c98a3c" ${S2}/>`),
    wrench: wrap(`<path d="M68 10 Q86 8 90 26 L78 30 L72 24 L66 30 L70 38 L64 46 Q54 38 58 24 Q60 12 68 10Z" fill="#b8c4cf" ${S}/><path d="M60 42 L20 82 Q14 88 20 92 Q26 96 30 90 L68 50Z" fill="#9aa5b1" ${S}/><circle cx="24" cy="87" r="3" fill="${O}"/>`),
    scroll: wrap(`<rect x="22" y="14" width="56" height="72" rx="4" fill="#fff6e0" ${S}/><path d="M16 16 Q16 8 26 8 h52 Q86 8 86 16 Q86 22 78 22 h-56Z" fill="#e8c88a" ${S}/><path d="M16 84 Q16 92 26 92 h52 Q86 92 86 84 Q86 78 78 78 h-56Z" fill="#e8c88a" ${S}/><path d="M32 34 h36 M32 44 h36 M32 54 h28 M32 64 h32" stroke="#c98a3c" stroke-width="3" stroke-linecap="round"/>`),
    store: wrap(`<rect x="16" y="40" width="68" height="48" fill="#fff6e6" ${S}/><path d="M10 40 L18 14 h64 L90 40Z" fill="#e74c3c" ${S}/><path d="M26 14 L22 40 M42 14 L40 40 M58 14 L60 40 M74 14 L78 40" stroke="#fff" stroke-width="5"/><path d="M10 40 L18 14 h64 L90 40Z" fill="none" ${S}/><rect x="24" y="52" width="22" height="18" fill="#9be7ff" ${S2}/><rect x="54" y="52" width="22" height="36" fill="#c98a3c" ${S2}/><circle cx="70" cy="72" r="2" fill="${O}"/>`),
    gear: wrap(`<path d="M44 8 h12 l2 12 l10 4 l10 -7 l8 8 l-7 10 l4 10 l12 2 v12 l-12 2 l-4 10 l7 10 l-8 8 l-10 -7 l-10 4 l-2 12 h-12 l-2 -12 l-10 -4 l-10 7 l-8 -8 l7 -10 l-4 -10 l-12 -2 v-12 l12 -2 l4 -10 l-7 -10 l8 -8 l10 7 l10 -4Z" fill="#9aa5b1" ${S}/><circle cx="50" cy="50" r="14" fill="#fff6e6" ${S}/>`),
    bolt: wrap(`<path d="M58 6 L22 56 h24 L38 94 L78 40 h-24Z" fill="#f6c343" ${S}/>${HL(46, 30, 5, 3)}`),
    clock: wrap(`<circle cx="50" cy="52" r="38" fill="#fff" ${S}/><circle cx="50" cy="52" r="30" fill="#fff6e6"/><path d="M50 52 V30 M50 52 L64 60" ${S}/><circle cx="50" cy="52" r="4" fill="${O}"/><rect x="42" y="6" width="16" height="8" rx="2" fill="#e74c3c" ${S2}/>`),
    hand: wrap(`<path d="M30 52 V28 Q30 20 37 20 Q44 20 44 28 V46 V18 Q44 10 51 10 Q58 10 58 18 V46 V24 Q58 17 65 17 Q72 17 72 24 V50 V36 Q72 30 78 30 Q84 30 84 36 V62 Q84 90 56 92 Q34 92 26 74 L16 56 Q12 48 20 46 Q26 44 30 52Z" fill="#ffd8b5" ${S}/><path d="M46 70 Q56 76 66 70" fill="none" ${S2}/>`),
    knife: wrap(`<path d="M14 86 L40 60 L48 68 L22 94 Q14 94 14 86Z" fill="#7a4a26" ${S}/><path d="M40 60 L84 10 Q94 18 86 32 L48 68Z" fill="#dfe6ee" ${S}/><path d="M50 52 L80 20" stroke="#fff" stroke-width="3"/><circle cx="26" cy="82" r="2.5" fill="#f6c343"/>`),
    pan: wrap(`<path d="M64 52 L94 30" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M64 52 L94 30" stroke="#7a4a26" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="58" r="32" fill="#4f5d75" ${S}/><circle cx="40" cy="58" r="24" fill="#2c3e50"/><path d="M28 54 Q28 44 40 44 Q54 44 52 56 Q54 66 42 68 Q28 68 28 54Z" fill="#fff"/><circle cx="41" cy="56" r="6" fill="#ffb52f"/>`),
    apron: wrap(`<path d="M34 10 Q50 20 66 10" fill="none" ${S}/><path d="M34 14 h32 v18 l12 4 l-4 54 h-48 l-4 -54 l12 -4Z" fill="#fff" ${S}/><rect x="38" y="52" width="24" height="16" rx="3" fill="#ff7a5c" ${S2}/><path d="M22 36 L6 42 M78 36 L94 42" ${S}/>`),
    sign: wrap(`<path d="M30 6 L30 20 M70 6 L70 20" ${S}/><rect x="8" y="20" width="84" height="46" rx="8" fill="#2b1d2f" ${S}/><rect x="14" y="26" width="72" height="34" rx="5" fill="none" stroke="#ff6fa8" stroke-width="3"/><text x="50" y="50" text-anchor="middle" font-size="18" font-weight="900" fill="#9be7ff" font-family="sans-serif">OPEN</text><path d="M44 66 L44 94 M56 66 L56 94" ${S}/>`),
    sofa: wrap(`<rect x="16" y="28" width="68" height="34" rx="10" fill="#b57edc" ${S}/><rect x="6" y="44" width="20" height="34" rx="8" fill="#9b59b6" ${S}/><rect x="74" y="44" width="20" height="34" rx="8" fill="#9b59b6" ${S}/><rect x="24" y="56" width="52" height="22" rx="6" fill="#c39bd3" ${S}/><path d="M14 78 v10 M86 78 v10" ${S}/>`),
    parasol: wrap(`<path d="M50 30 V92" stroke="#7a4a26" stroke-width="5"/><path d="M8 40 Q14 8 50 6 Q86 8 92 40 Q80 32 71 40 Q60 30 50 40 Q40 30 29 40 Q20 32 8 40Z" fill="#ff7a5c" ${S}/><path d="M29 40 Q34 14 50 6 Q66 14 71 40" fill="none" stroke="#fff" stroke-width="3"/><rect x="24" y="86" width="52" height="8" rx="3" fill="#c98a3c" ${S2}/>`),
    phone: wrap(`<rect x="26" y="6" width="48" height="88" rx="10" fill="#2c3e50" ${S}/><rect x="31" y="16" width="38" height="64" rx="3" fill="#9be7ff"/><path d="M40 50 Q40 40 50 46 Q60 40 60 50 Q60 58 50 64 Q40 58 40 50Z" fill="#ff6f91" ${S2}/><circle cx="50" cy="87" r="3" fill="#fff"/>`),
    tv: wrap(`<path d="M36 6 L50 18 L64 6" fill="none" ${S}/><rect x="8" y="18" width="84" height="60" rx="10" fill="#4f5d75" ${S}/><rect x="16" y="26" width="58" height="44" rx="6" fill="#9be7ff" ${S2}/><circle cx="83" cy="34" r="4" fill="#f6c343" ${S2}/><circle cx="83" cy="48" r="4" fill="#e74c3c" ${S2}/><path d="M24 90 L30 78 M76 90 L70 78" ${S}/>${star(45, 48, 11, '#fff')}`),
    box: wrap(`<path d="M10 34 L50 18 L90 34 L50 50Z" fill="#e8c88a" ${S}/><path d="M10 34 L50 50 L50 92 L10 76Z" fill="#c98a3c" ${S}/><path d="M90 34 L50 50 L50 92 L90 76Z" fill="#d9a35c" ${S}/><path d="M30 26 L70 42 L70 58" fill="none" stroke="#fff" stroke-width="5"/>`),
    megaphone: wrap(`<path d="M18 40 L60 16 L60 84 L18 60Z" fill="#ff7a5c" ${S}/><rect x="8" y="38" width="14" height="24" rx="3" fill="#e74c3c" ${S}/><ellipse cx="60" cy="50" rx="8" ry="34" fill="#ffb59c" ${S}/><path d="M74 34 Q82 50 74 66 M82 26 Q94 50 82 74" fill="none" ${S}/><path d="M26 60 L32 84 h10 L36 62" fill="#e74c3c" ${S2}/>`),
    plane: wrap(`<path d="M10 56 Q8 48 18 48 L82 44 Q96 44 94 52 Q92 60 80 60 L18 62 Q10 62 10 56Z" fill="#fff" ${S}/><path d="M46 48 L30 14 h12 L64 46Z M46 60 L32 88 h12 L62 60Z" fill="#4aa3df" ${S}/><path d="M14 50 L8 34 h8 L24 48Z" fill="#4aa3df" ${S2}/><g fill="#9be7ff"><circle cx="70" cy="52" r="2.5"/><circle cx="60" cy="52" r="2.5"/><circle cx="50" cy="53" r="2.5"/></g>`),
    satellite: wrap(`<rect x="38" y="38" width="24" height="24" rx="4" fill="#f6c343" ${S} transform="rotate(45 50 50)"/><rect x="4" y="38" width="26" height="24" fill="#4aa3df" ${S}/><rect x="70" y="38" width="26" height="24" fill="#4aa3df" ${S}/><path d="M30 50 h10 M60 50 h10 M17 38 v24 M83 38 v24" ${S2}/><path d="M50 30 V14" ${S}/><circle cx="50" cy="12" r="4" fill="#e74c3c" ${S2}/>`),
    galaxy: wrap(`<circle cx="50" cy="50" r="42" fill="#2d1b69" ${S}/><path d="M50 50 Q70 30 82 46 Q86 66 62 74 Q34 80 24 58 Q16 32 42 22" fill="none" stroke="#c56cf0" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="8" fill="#ffd6ff"/>${star(28, 30, 5, '#fff')}${star(74, 70, 4, '#f6c343')}`),
    hole: wrap(`<ellipse cx="50" cy="56" rx="42" ry="30" fill="#1b1440" ${S}/><ellipse cx="50" cy="56" rx="30" ry="20" fill="#3d2c8a"/><ellipse cx="50" cy="56" rx="18" ry="11" fill="#7b5cff"/><ellipse cx="50" cy="56" rx="7" ry="4" fill="#fff"/>${star(20, 20, 5, '#9be7ff')}${star(80, 16, 4, '#fff')}`),
    infinity: wrap(`<path d="M50 50 Q36 26 22 34 Q8 44 18 60 Q30 74 50 50 Q70 26 82 36 Q94 46 84 62 Q70 74 50 50Z" fill="none" stroke="${O}" stroke-width="14"/><path d="M50 50 Q36 26 22 34 Q8 44 18 60 Q30 74 50 50 Q70 26 82 36 Q94 46 84 62 Q70 74 50 50Z" fill="none" stroke="#f6c343" stroke-width="8"/>`),
    ticket: wrap(`<path d="M8 28 h84 v14 q-8 0 -8 8 q0 8 8 8 v14 h-84 v-14 q8 0 8 -8 q0 -8 -8 -8Z" fill="#e74c3c" ${S}/><path d="M68 30 v40" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/><text x="38" y="58" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" font-family="sans-serif">VIP</text>`),
    glass: wrap(`<path d="M30 10 h20 v24 q0 16 -10 18 q-10 -2 -10 -18Z" fill="#fff" fill-opacity=".6" ${S}/><path d="M31 22 h18 v12 q0 12 -9 14 q-9 -2 -9 -14Z" fill="#f6e58d"/><path d="M40 52 v30 M30 84 h20" ${S}/><path d="M56 16 h20 v24 q0 16 -10 18 q-10 -2 -10 -18Z" fill="#fff" fill-opacity=".6" ${S}/><path d="M57 28 h18 v12 q0 12 -9 14 q-9 -2 -9 -14Z" fill="#f6e58d"/><path d="M66 58 v28 M56 88 h20" ${S}/><g fill="#fff"><circle cx="38" cy="30" r="2"/><circle cx="66" cy="36" r="2"/></g>`),
    chair: wrap(`<rect x="26" y="8" width="48" height="44" rx="8" fill="#f6c343" ${S}/><rect x="34" y="16" width="32" height="28" rx="4" fill="#e74c3c"/><rect x="20" y="50" width="60" height="14" rx="5" fill="#e74c3c" ${S}/><path d="M26 64 L22 94 M74 64 L78 94" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`),
    door: wrap(`<rect x="22" y="6" width="56" height="88" rx="4" fill="#7a4a26" ${S}/><rect x="30" y="14" width="40" height="32" rx="3" fill="#8e5a33" ${S2}/><rect x="30" y="52" width="40" height="34" rx="3" fill="#8e5a33" ${S2}/><circle cx="68" cy="50" r="4" fill="#f6c343" ${S2}/><rect x="36" y="22" width="28" height="12" rx="2" fill="#f6c343"/>`),
    gem: wrap(`<path d="M24 14 h52 l18 24 L50 92 L6 38Z" fill="#4ef0ff" ${S}/><path d="M6 38 h88 M24 14 L36 38 L50 92 L64 38 L76 14 M36 38 L50 14 L64 38" fill="none" ${S2}/>${HL(30, 28, 6, 3)}`),
    goldhand: wrap(`<path d="M30 52 V28 Q30 20 37 20 Q44 20 44 28 V46 V18 Q44 10 51 10 Q58 10 58 18 V46 V24 Q58 17 65 17 Q72 17 72 24 V50 V36 Q72 30 78 30 Q84 30 84 36 V62 Q84 90 56 92 Q34 92 26 74 L16 56 Q12 48 20 46 Q26 44 30 52Z" fill="#f6c343" ${S}/>${star(56, 66, 10, '#fff')}`),
    moneybag: wrap(`<path d="M38 22 L32 8 Q50 14 68 8 L62 22Z" fill="#c98a3c" ${S}/><path d="M38 24 Q8 50 16 76 Q24 94 50 94 Q76 94 84 76 Q92 50 62 24Z" fill="#d9a35c" ${S}/><rect x="36" y="20" width="28" height="8" rx="3" fill="#7a4a26" ${S2}/><text x="50" y="76" text-anchor="middle" font-size="36" font-weight="900" fill="#7a4a26" font-family="sans-serif">₩</text>`),
    handshake: wrap(`<path d="M4 40 L24 32 L36 60 L18 68Z" fill="#4aa3df" ${S}/><path d="M96 40 L76 32 L64 60 L82 68Z" fill="#ff7a5c" ${S}/><path d="M26 38 Q40 30 52 36 L70 34 L76 56 Q66 72 54 76 Q44 78 34 62Z" fill="#ffd8b5" ${S}/><path d="M46 50 Q54 44 60 50 M42 58 Q50 52 58 58 M40 66 Q48 60 54 66" fill="none" ${S2}/>`),
    moon: wrap(`<path d="M62 8 Q30 12 26 46 Q24 84 62 92 Q34 98 16 76 Q0 52 14 28 Q30 4 62 8Z" fill="#f6c343" ${S}/>${star(64, 36, 8, '#fff')}${star(80, 62, 5, '#fff')}<circle cx="24" cy="50" r="3" fill="#e0a92b"/>`),
    card: wrap(`<rect x="8" y="20" width="84" height="60" rx="8" fill="#fff6e6" ${S}/><circle cx="30" cy="46" r="10" fill="#ffd8b5" ${S2}/><path d="M16 72 Q16 58 30 58 Q44 58 44 72" fill="#4aa3df" ${S2}/><path d="M52 40 h30 M52 50 h30 M52 60 h20" stroke="#c98a3c" stroke-width="4" stroke-linecap="round"/>`),
    notebook: wrap(`<rect x="20" y="8" width="62" height="84" rx="6" fill="#e74c3c" ${S}/><rect x="28" y="8" width="6" height="84" fill="#a0262a"/><rect x="40" y="22" width="32" height="18" rx="3" fill="#fff6e6" ${S2}/><path d="M44 30 h24" stroke="#c98a3c" stroke-width="3"/>${star(56, 64, 10, '#f6c343')}`),
    suitcase: wrap(`<rect x="10" y="30" width="80" height="58" rx="8" fill="#7a4a26" ${S}/><path d="M36 30 V18 Q36 12 42 12 h16 Q64 12 64 18 V30" fill="none" ${S}/><path d="M10 52 h80" ${S2}/><rect x="42" y="46" width="16" height="12" rx="2" fill="#f6c343" ${S2}/><path d="M26 30 v58 M74 30 v58" stroke="#5a3418" stroke-width="3"/>`),
    fire: wrap(`<path d="M50 6 Q58 26 72 34 Q90 48 84 70 Q76 94 50 94 Q24 94 16 70 Q10 50 28 36 Q30 50 38 52 Q34 30 50 6Z" fill="#ff7a2f" ${S}/><path d="M50 40 Q56 56 66 62 Q72 78 56 86 Q40 90 34 76 Q30 64 42 56 Q42 66 48 66 Q44 54 50 40Z" fill="#f6c343"/>`),
    heart: wrap(`<path d="M50 88 Q10 60 12 34 Q14 14 32 12 Q44 12 50 26 Q56 12 68 12 Q86 14 88 34 Q90 60 50 88Z" fill="#ff6f91" ${S}/>${HL(30, 30, 7, 4)}`),
    gift: wrap(`<rect x="12" y="40" width="76" height="50" rx="4" fill="#e74c3c" ${S}/><rect x="8" y="28" width="84" height="16" rx="4" fill="#ff7a5c" ${S}/><rect x="44" y="28" width="12" height="62" fill="#f6c343" ${S2}/><path d="M50 28 Q30 4 22 18 Q18 28 50 28 Q82 28 78 18 Q70 4 50 28Z" fill="#f6c343" ${S}/>`),
    order: wrap(`<path d="M18 6 h64 v86 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6 l-8 -6 l-8 6Z" fill="#fff" ${S}/><path d="M28 22 h44 M28 34 h44 M28 46 h30" stroke="#c98a3c" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="68" r="12" fill="#2ecc71" ${S2}/><path d="M56 68 l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`),
    chest: wrap(`<path d="M10 44 Q10 16 50 16 Q90 16 90 44Z" fill="#c98a3c" ${S}/><rect x="10" y="44" width="80" height="44" rx="4" fill="#a0652c" ${S}/><path d="M10 44 h80 M30 16 v72 M70 16 v72" stroke="#f6c343" stroke-width="5"/><rect x="42" y="38" width="16" height="18" rx="3" fill="#f6c343" ${S2}/><circle cx="50" cy="48" r="2.5" fill="${O}"/>`),
    lock: wrap(`<path d="M30 46 V32 Q30 12 50 12 Q70 12 70 32 V46" fill="none" stroke="${O}" stroke-width="10"/><path d="M30 46 V32 Q30 12 50 12 Q70 12 70 32 V46" fill="none" stroke="#9aa5b1" stroke-width="5"/><rect x="20" y="44" width="60" height="46" rx="8" fill="#f6c343" ${S}/><circle cx="50" cy="62" r="6" fill="${O}"/><path d="M50 64 V76" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`),
    check: wrap(`<circle cx="50" cy="50" r="40" fill="#2ecc71" ${S}/><path d="M30 50 L44 64 L72 36" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`),
    save: wrap(`<rect x="12" y="12" width="76" height="76" rx="8" fill="#4aa3df" ${S}/><rect x="26" y="12" width="44" height="26" fill="#fff" ${S2}/><rect x="56" y="18" width="8" height="14" fill="#4f5d75"/><rect x="24" y="52" width="52" height="36" rx="3" fill="#fff6e6" ${S2}/>`),
    logo: wrap(`<circle cx="50" cy="54" r="40" fill="#fff" ${S}/><circle cx="50" cy="54" r="30" fill="#eef0f2"/><path d="M28 54 Q26 36 44 38 Q58 30 68 42 Q80 54 66 66 Q54 76 38 70 Q26 66 28 54Z" fill="#fff" ${S2}/><circle cx="50" cy="54" r="10" fill="#ffb52f" ${S2}/><path d="M30 18 Q20 10 28 4 Q34 -2 42 4 Q50 -2 58 4 Q68 0 70 8 Q78 14 70 20Z" fill="#fff" ${S2}/>`),
    present: null,
  };
  ICON.present = ICON.gift;

  // ───────────── 손님 생성 ─────────────
  const CUST_STYLE = [
    { hats: ['', '', 'cap', 'beret'], acc: ['', '', 'bag'] },
    { hats: ['', 'cap', 'bandana'], acc: ['', 'balloon', 'bag'] },
    { hats: ['', 'cap', 'beret'], acc: ['', 'bag', 'heart'] },
    { hats: ['', 'cap', 'beret'], acc: ['camera', 'bag', 'heart'] },
    { hats: ['', 'cap', 'beret', 'bandana'], acc: ['balloon', 'bag', ''] },
    { hats: ['', 'top', 'tiara'], acc: ['', 'wine', 'cane'], suit: true },
    { hats: ['top', 'tiara', 'crown', ''], acc: ['wine', 'cane', ''], suit: true },
    { hats: ['top', 'tiara', 'crown'], acc: ['wine', 'cane', 'star'], suit: true, eyes: ['monocle', 'dot'] },
    { hats: ['crown', 'tiara', 'wizard', 'top'], acc: ['wine', 'star', 'cane'], suit: true, eyes: ['monocle', 'shades', 'dot'] },
    { hats: ['helmet', 'wizard', 'crown', 'hood'], acc: ['star', 'camera'], specials: ['cat'] },
    { hats: [''], acc: ['star', ''], bubble: true, specials: ['alien', 'robot', 'alien'] },
    { hats: ['wizard', 'crown'], acc: ['star', 'clock'], specials: ['alien', 'ghost', 'dragon', 'cat'] },
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const SPECIAL = { alien, robot, ghost, dragon, cat };
  function customerSvg(tier) {
    const c = CUST_STYLE[Math.min(tier, CUST_STYLE.length - 1)];
    if (c.specials && Math.random() < 0.45) return SPECIAL[pick(c.specials)]();
    const hairStyle = pick(['short', 'long', 'bun', 'spiky', 'curly', 'pony', 'slick']);
    const o = {
      skin: pick(SKINS), hairColor: pick(HAIRS), hair: hairStyle, shirt: pick(SHIRTS),
      hat: pick(c.hats), hatColor: pick(SHIRTS), acc: pick(c.acc) || undefined,
      eyes: c.eyes ? pick(c.eyes) : pick(['dot', 'dot', 'happy', 'glasses', 'wink']),
      mouth: pick(['smile', 'smile', 'open', 'o']), bubble: c.bubble && Math.random() < 0.7,
    };
    if (c.suit && Math.random() < 0.6) { o.suit = pick(['#2c3e50', '#222', '#5b3a8a', '#7a1f2b']); o.neck = pick(['bow', 'tie']); }
    return person(o);
  }
  function vipSvg() {
    return person({ hair: 'slick', hairColor: '#e8c76a', hat: 'crown', suit: '#7a1f2b', shirt: '#fff', neck: 'bow', eyes: 'shades', mouth: 'smirk', acc: 'star', skin: pick(SKINS) });
  }

  // 손님 도트 그림 (Gemini) — 단계별로 등장 손님 구성이 달라짐. 로드 실패 시 SVG 손님으로 대체
  const CASUAL = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5'];
  const RICH = ['r0', 'r1', 'r2', 'r5'];
  const ROYAL = ['r0', 'r1', 'r2', 'r3', 'r4', 'r5'];
  function custPool(tier) {
    if (tier <= 4) return tier >= 3 ? CASUAL.concat(['r2']) : CASUAL;
    if (tier <= 6) return CASUAL.slice(2).concat(RICH);
    if (tier <= 8) return ROYAL;
    return ROYAL;
  }
  const custImg = (name, onerr) => `<img class="art art-img" src="img/cust/${name}.png" alt="" draggable="false" onerror="${onerr}">`;
  function randomCustomer(tier) {
    const c = CUST_STYLE[Math.min(tier, CUST_STYLE.length - 1)];
    const t = Math.max(0, Math.min(tier | 0, CUST_STYLE.length - 1));
    const name = c.specials && Math.random() < 0.45 ? pick(c.specials) : pick(custPool(tier));
    return custImg(name, `this.outerHTML=ART.customerSvg(${t})`);
  }
  function vipCustomer() {
    return custImg('vip', 'this.outerHTML=ART.vipSvg()');
  }

  // ───────────── AI 생성 이미지 (Gemini) — 없거나 로드 실패 시 위 SVG로 대체 ─────────────
  const IMG = {};
  Object.keys(STAFF_ART).forEach((k) => (IMG['staff:' + k] = 'img/staff/' + k + '.png'));
  RECIPE_ART.forEach((_, i) => (IMG['recipe:' + i] = 'img/menu/' + i + '.png'));
  // 도트 아이콘이 준비된 것만 등록 (나머지는 SVG)
  const ICON_PNG = 'apron bolt box card chair clock coin door galaxy gear gem glass goldhand hand handshake hole infinity knife megaphone moneybag moon pan parasol people phone plane satellite scroll sign sofa star store ticket trophy tv wrench notebook suitcase fire heart gift order chest lock check save logo'.split(' ');
  ICON_PNG.forEach((k) => (IMG[k] = 'img/icon/' + k + '.png'));
  IMG.present = 'img/icon/gift.png';
  function imgPath(key) {
    if (IMG[key]) return IMG[key];
    if (key.startsWith('food:')) { const i = RECIPE_ART.indexOf(key.slice(5)); if (i >= 0) return IMG['recipe:' + i]; }
    return null;
  }
  function fallback(el) { const k = el.dataset.k; IMG[k] = null; delete cache[k]; el.outerHTML = svg(k); }

  // ───────────── 조회 ─────────────
  const cache = {};
  function get(key) {
    if (cache[key]) return cache[key];
    const p = imgPath(key);
    if (p) return (cache[key] = `<img class="art art-img" src="${p}" data-k="${key}" alt="" draggable="false" onerror="ART.fallback(this)">`);
    return (cache[key] = svg(key));
  }
  function svg(key) {
    let s = '';
    const [k, v] = key.split(':');
    if (k === 'staff') s = STAFF_ART[v]();
    else if (k === 'food') s = FOOD[v];
    else if (k === 'recipe') s = FOOD[RECIPE_ART[+v]];
    else s = ICON[key] || ICON.star;
    return s;
  }
  // 캔버스용 이미지
  const imgCache = {};
  function image(key) {
    if (imgCache[key]) return imgCache[key];
    const img = new Image();
    const svgSrc = () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(key).replace('<svg ', '<svg width="100" height="100" '));
    const p = imgPath(key);
    if (p) { img.onerror = () => { img.onerror = null; img.src = svgSrc(); }; img.src = p; } else img.src = svgSrc();
    return (imgCache[key] = img);
  }
  root.ART = { get, image, fallback, svgOf: svg, randomCustomer, vipCustomer, customerSvg, vipSvg, star, RECIPE_ART };
})(this);
