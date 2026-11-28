// Card artwork (inline SVG strings) for Next Station Paris. Pure functions of a card, no game logic.
// Cards are landscape (viewBox 280 x 200); phones held upright get a tall variant (200 x 280) via artFor(card, true).
// Our own Paris look: bold flat monuments under a pale sun on the Street cards; a tiled station wall with an enamel
// line-diagram plate on the Metro cards, where the symbol is the station.
(() => {
  const NAVY = '#1b2152', LEMON = '#edf28f', LEMON2 = '#e2e97c', TEAL = '#1fa6ab', RED = '#e1312e', DRED = '#a8141c',
    STRIPE = '#e2294f', BLUE = '#2b8fe0', SKYB = '#3aa9ea', SKYB2 = '#2f97dc', WHITE = '#fff', YEL = '#f7d21e',
    GREEN = '#2f9d55', GREEN2 = '#58bd70', DGREEN = '#1c7442', WALL = '#97dbb9', FLOOR = '#6fc89f', FLOOR2 = '#5bb98d',
    GLASS = '#c4e8fb', CREAM = '#f4f7ee';
  const SKIN = ['#f6d0ae', '#e3a678', '#9b6545'];
  const r = (v) => Math.round(v * 100) / 100;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // ---------- symbols, on a 100 x 100 grid as bold outlines (like the real cards) ----------
  const S = `fill="none" stroke="${NAVY}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"`;
  const SHAPE = {
    circle: `<circle cx="50" cy="50" r="27" ${S}/>`,
    triangle: `<polygon points="50,21 80,76 20,76" ${S}/>`,
    square: `<rect x="25" y="25" width="50" height="50" rx="3" ${S}/>`,
    pentagon: `<polygon points="50,19 80,41 69,78 31,78 20,41" ${S}/>`,
  };
  // the four symbols in a red sign: Free Entry / Guided Tour, the "joker"
  const mini = (shape, x, y) => `<g transform="translate(${x - 15} ${y - 15}) scale(.3)">${SHAPE[shape].replace(/stroke-width="9"/, 'stroke-width="11"')}</g>`;
  const JOKER4 = `<rect x="4" y="4" width="92" height="92" rx="22" fill="${RED}"/><path d="M26 26L74 74M74 26L26 74" stroke="${DRED}" stroke-width="10" stroke-linecap="round"/>
    ${[[27, 27], [73, 27], [27, 73], [73, 73]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${WHITE}" stroke="${NAVY}" stroke-width="2.5"/>`).join('')}
    ${mini('square', 27, 27)}${mini('triangle', 73, 27)}${mini('pentagon', 27, 73)}${mini('circle', 73, 73)}`;
  // a monument: a navy star badge
  const MONUMENT = `<circle cx="50" cy="50" r="46" fill="${CREAM}" stroke="${NAVY}" stroke-width="4"/>
    ${range(8, i => `<path d="M50 6L58 24H42z" fill="${NAVY}" transform="rotate(${i * 45} 50 50)"/>`)}
    <circle cx="50" cy="50" r="27" fill="${NAVY}"/><circle cx="50" cy="50" r="19" fill="none" stroke="${CREAM}" stroke-width="3"/>
    <circle cx="50" cy="50" r="6" fill="${CREAM}"/>${[[50, 34], [50, 66], [34, 50], [66, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="${CREAM}"/>`).join('')}`;
  // the whole Free Entry / Guided Tour pictogram: [four symbols] / [monument] + [four symbols], on a 256 x 72 grid
  const jokerRow = (ink) => `<g transform="translate(6 6) scale(.6)">${JOKER4}</g><path d="M84 66L96 8" stroke="${ink}" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(106 9) scale(.54)">${MONUMENT}</g><path d="M171 36h12M177 30v12" stroke="${ink}" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="translate(190 6) scale(.6)">${JOKER4}</g>`;
  // Railway Switch: tracks forking, with a small blue "+" station
  const SWITCH_ICON = `<rect x="4" y="4" width="92" height="92" rx="20" fill="${WHITE}" stroke="${NAVY}" stroke-width="5"/>
    <path d="M26 20V80M40 20V80" stroke="${NAVY}" stroke-width="6" stroke-linecap="round"/>
    <path d="M56 20C56 46 74 44 76 50M70 20C62 46 50 52 52 80" stroke="${RED}" stroke-width="7" stroke-linecap="round" fill="none"/>
    <rect x="58" y="56" width="30" height="30" rx="6" fill="${BLUE}" stroke="${WHITE}" stroke-width="3"/><circle cx="73" cy="71" r="9" fill="${YEL}" stroke="${NAVY}" stroke-width="2"/><path d="M73 66v10M68 71h10" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/>`;
  const ICON = {
    circle: SHAPE.circle, triangle: SHAPE.triangle, square: SHAPE.square, pentagon: SHAPE.pentagon,
    joker: JOKER4,
    switch: `<rect width="100" height="100" fill="${NAVY}"/>${SWITCH_ICON}`,   // used on its own for the "held" caption
  };

  // ---------- our own Paris ----------
  // A travel-poster look: monuments are bold flat shapes in two teals (a light face and a shaded side), under a pale sun,
  // with a Haussmann roofline behind and a red kerb in front. The Metro cards are a station wall: an enamel name plate
  // with a line diagram where the card's symbol is the station, white bevelled tiles below, and a platform scene.
  const TEAL_D = '#14808a', TEAL_L = '#4fc6c0', DARK = '#0e5560', SUN = '#f8f3b8', GOLD = '#f6c637', ROYAL = '#1f62c8', TILE = '#f6f3e4', TILE_L = '#d9d6c4';
  const GY = 160;
  const arch = (x, y, w, h) => `M${x} ${y + h}V${r(y + w / 2)}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${r(y + w / 2)}V${y + h}Z`;

  // ---- people: simple, friendly, faceless; head, hair, torso, legs ----
  const HAIR = ['#2a1c14', '#6b4226', '#c9852a', NAVY];
  const person = (x, y, c, o = {}) => {
    const s = o.s || 1, sk = SKIN[o.k || 0], h = o.h || HAIR[0];
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4.2" y="-11" width="3.6" height="11" rx="1.6" fill="${NAVY}"/><rect x="0.6" y="-11" width="3.6" height="11" rx="1.6" fill="${NAVY}"/>
      <rect x="-6" y="-27" width="12" height="18" rx="5.5" fill="${c}"/>${o.bag ? `<rect x="${o.f ? 5 : -12}" y="-20" width="7" height="9" rx="2" fill="${o.bag}"/>` : ''}
      <circle cx="0" cy="-33" r="5.6" fill="${sk}"/><path d="M-5.8 -34A5.8 5.8 0 0 1 5.8 -34Q0 -37 -5.8 -34Z" fill="${h}"/>${o.beret ? `<ellipse cx="1" cy="-38" rx="6.5" ry="2.6" fill="${o.beret}"/>` : ''}</g>`;
  };
  const tree = (x, y, s = 1, crown = GREEN2) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-14" width="4" height="14" fill="${NAVY}"/><circle cx="0" cy="-26" r="15" fill="${crown}"/><circle cx="5" cy="-22" r="11" fill="${GREEN}" opacity=".55"/><circle cx="14" cy="-6" r="7" fill="${YEL}"/></g>`;
  const lamp = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-1.6" y="-46" width="3.2" height="46" fill="${DGREEN}"/><path d="M-7 0q7-9 14 0z" fill="${DGREEN}"/><path d="M-9 -46h18l-3-9h-12z" fill="${DGREEN}"/><circle cx="0" cy="-50" r="3.2" fill="${GOLD}"/></g>`;
  const car = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="0" y="-14" width="44" height="13" rx="4" fill="${c}"/><path d="M8 -14l5-9h17l6 9z" fill="${c}"/><path d="M14 -14l3-6h5v6zM25 -14v-6h5l3 6z" fill="${GLASS}"/><circle cx="11" cy="-1" r="5" fill="${NAVY}"/><circle cx="34" cy="-1" r="5" fill="${NAVY}"/></g>`;
  const msign = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-1.4" y="-34" width="2.8" height="34" fill="${NAVY}"/><circle cx="0" cy="-40" r="10.5" fill="${RED}" stroke="${WHITE}" stroke-width="2.4"/><path d="M-5 -35v-10l5 6 5-6v10" fill="none" stroke="${WHITE}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  const easel = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-9 0L0 -26L9 0M0 -26V0" stroke="${NAVY}" stroke-width="2" fill="none"/><rect x="-8" y="-24" width="16" height="13" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.6"/><path d="M-6 -13l4-5 3 3 3-4 4 6z" fill="${TEAL_L}"/></g>`;

  // ---- the roofline: Haussmann mansard roofs and chimney pots, a lighter lemon than the sky ----
  const roofline = () => {
    const hs = [26, 34, 22, 30, 36, 24, 32, 28, 34];
    return range(9, (i) => { const x = -6 + i * 34, h = hs[i], t = GY - h;
      return `<path d="M${x} ${GY}V${t}L${x + 6} ${t - 9}H${x + 24}L${x + 30} ${t}V${GY}Z" fill="${LEMON2}"/><rect x="${x + 9}" y="${t - 17}" width="4" height="9" fill="${LEMON2}"/><rect x="${x + 19}" y="${t - 14}" width="3" height="6" fill="${LEMON2}"/>
        ${range(2, j => `<rect x="${x + 6 + j * 11}" y="${t + 5}" width="6" height="9" rx="3" fill="${LEMON}"/>`)}`; });
  };
  const sunBack = () => `<circle cx="188" cy="86" r="86" fill="${SUN}" opacity=".6"/><circle cx="188" cy="86" r="62" fill="${SUN}"/>`;
  const cloud = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8a8 8 0 0 1 8-8a10 10 0 0 1 18 2a7 7 0 0 1 8 6z" fill="${WHITE}" opacity=".75"/>`;

  // ---- monuments: flat shapes, light face + shaded side, cream openings ----
  const win = (x, y, w, h) => `<path d="${arch(x, y, w, h)}" fill="${LEMON}"/>`;
  const dark = (x, y, w, h) => `<path d="${arch(x, y, w, h)}" fill="${DARK}"/>`;
  const MON = {
    triangle: () => `<path d="M174 74L180 20L186 74z" fill="${TEAL_D}"/><path d="M178 52h4M177 62h6" stroke="${TEAL_L}" stroke-width="1.4"/>
      <rect x="118" y="70" width="124" height="${GY - 70}" fill="${TEAL}"/><rect x="118" y="36" width="32" height="${GY - 36}" fill="${TEAL}"/><rect x="210" y="36" width="32" height="${GY - 36}" fill="${TEAL}"/>
      <rect x="114" y="32" width="40" height="8" fill="${TEAL_D}"/><rect x="206" y="32" width="40" height="8" fill="${TEAL_D}"/><rect x="232" y="36" width="10" height="${GY - 36}" fill="${TEAL_D}" opacity=".55"/>
      ${[0, 1].map(k => `${win(124 + k * 92, 48, 8, 30)}${win(136 + k * 92, 48, 8, 30)}`).join('')}
      <rect x="150" y="96" width="60" height="6" fill="${TEAL_D}"/>${range(10, i => `<rect x="${153 + i * 6}" y="97.5" width="3" height="3" fill="${LEMON}"/>`)}
      <circle cx="180" cy="84" r="14" fill="${TEAL_D}"/><circle cx="180" cy="84" r="11" fill="${LEMON}"/>${range(12, i => `<path d="M180 84L${r(180 + 11 * Math.cos(i * Math.PI / 6))} ${r(84 + 11 * Math.sin(i * Math.PI / 6))}" stroke="${TEAL_D}" stroke-width="1.2"/>`)}<circle cx="180" cy="84" r="3.4" fill="${TEAL_D}"/>
      ${dark(166, 118, 28, GY - 118)}${dark(136, 126, 20, GY - 126)}${dark(204, 126, 20, GY - 126)}${win(171, 126, 18, GY - 126)}`,
    square: () => `<rect x="112" y="52" width="136" height="${GY - 52}" fill="${TEAL}"/><rect x="232" y="52" width="16" height="${GY - 52}" fill="${TEAL_D}" opacity=".55"/>
      <rect x="108" y="48" width="144" height="8" fill="${TEAL_D}"/><rect x="112" y="56" width="136" height="20" fill="${TEAL_D}"/>
      ${range(9, i => `<circle cx="${124 + i * 14}" cy="66" r="4.2" fill="${LEMON}"/>`)}<path d="M112 80h136M112 86h136" stroke="${TEAL_L}" stroke-width="1.6"/>
      <path d="${arch(150, 96, 60, GY - 96)}" fill="${DARK}"/><path d="${arch(158, 106, 44, GY - 106)}" fill="${TEAL_D}"/><path d="${arch(166, 116, 28, GY - 116)}" fill="${DARK}"/>
      <rect x="120" y="94" width="22" height="46" rx="2" fill="${TEAL_L}"/><rect x="218" y="94" width="22" height="46" rx="2" fill="${TEAL_L}"/>
      ${range(3, i => `<circle cx="131" cy="${103 + i * 14}" r="4" fill="${TEAL_D}"/><circle cx="229" cy="${103 + i * 14}" r="4" fill="${TEAL_D}"/>`)}<path d="M118 ${GY - 10}h18M224 ${GY - 10}h18" stroke="${TEAL_D}" stroke-width="3"/>`,
    circle: () => `<rect x="112" y="100" width="136" height="${GY - 100}" fill="${TEAL}"/><rect x="232" y="100" width="16" height="${GY - 100}" fill="${TEAL_D}" opacity=".55"/>
      <path d="M180 22V34M175 28h10" stroke="${TEAL_D}" stroke-width="3"/><path d="M154 82A26 38 0 0 1 206 82z" fill="${TEAL_D}"/>${range(5, i => `<path d="M180 48Q${r(160 + i * 10)} 60 ${r(156 + i * 12)} 82" stroke="${TEAL_L}" stroke-width="1.2" fill="none"/>`)}
      <rect x="142" y="82" width="76" height="22" fill="${TEAL}"/><path d="M142 82l38-16 38 16z" fill="${TEAL_D}"/><rect x="142" y="82" width="76" height="4" fill="${TEAL_L}"/>
      <rect x="112" y="92" width="26" height="12" fill="${TEAL_D}"/><rect x="222" y="92" width="26" height="12" fill="${TEAL_D}"/>
      <circle cx="125" cy="86" r="5" fill="${GOLD}"/><circle cx="235" cy="86" r="5" fill="${GOLD}"/><path d="M121 90h8M231 90h8" stroke="${GOLD}" stroke-width="3"/><circle cx="180" cy="62" r="4" fill="${GOLD}"/>
      <rect x="112" y="104" width="136" height="5" fill="${TEAL_L}"/>${range(11, i => `<rect x="${120 + i * 11.2}" y="111" width="5" height="22" fill="${LEMON}"/>`)}
      ${range(6, i => `<path d="${arch(120 + i * 21.5, 138, 14, GY - 138)}" fill="${DARK}"/>`)}`,
    pentagon: () => `<path d="M154 80A26 34 0 0 1 206 80z" fill="${TEAL_D}"/>${range(5, i => `<path d="M180 46Q${r(162 + i * 9)} 60 ${r(158 + i * 11)} 80" stroke="${TEAL_L}" stroke-width="1.2" fill="none"/>`)}
      <rect x="176" y="34" width="8" height="12" fill="${TEAL}"/><path d="M180 20V34M175 26h10" stroke="${TEAL_D}" stroke-width="2.6"/>
      <rect x="152" y="80" width="56" height="26" fill="${TEAL}"/>${range(6, i => `<rect x="${156 + i * 9}" y="84" width="4" height="18" fill="${LEMON}"/>`)}
      <path d="M118 112L180 94L242 112z" fill="${TEAL_D}"/><path d="M142 110L180 99L218 110z" fill="${TEAL_L}"/>
      <rect x="122" y="112" width="116" height="${GY - 112}" fill="${TEAL}"/><rect x="222" y="112" width="16" height="${GY - 112}" fill="${TEAL_D}" opacity=".55"/>
      ${range(8, i => `<rect x="${128 + i * 14}" y="116" width="7" height="${GY - 118}" fill="${LEMON}"/>`)}<rect x="116" y="${GY - 6}" width="128" height="6" fill="${TEAL_D}"/>
      <rect x="92" y="130" width="30" height="${GY - 130}" fill="${TEAL_D}" opacity=".7"/><rect x="238" y="130" width="30" height="${GY - 130}" fill="${TEAL_D}" opacity=".7"/>`,
    joker: () => `<path d="M176 6L171 38L168 66H162L157 100H150L140 ${GY}H162Q176 118 190 ${GY}H212L202 100H195L190 66H184L181 38Z" fill="${TEAL_D}"/>
      <rect x="160" y="62" width="32" height="6" fill="${TEAL}"/><rect x="153" y="96" width="46" height="7" fill="${TEAL}"/>
      <path d="M165 68L189 96M187 68L163 96M158 104L196 134M194 104L156 134" stroke="${TEAL_L}" stroke-width="1.6"/>`,
    switch: () => `<path d="M138 98A42 62 0 0 1 222 98z" fill="${TEAL_L}"/>${range(6, i => `<path d="M180 36Q${r(150 + i * 10)} 60 ${r(144 + i * 14)} 98" stroke="${TEAL_D}" stroke-width="1.2" fill="none" opacity=".6"/>`)}
      <rect x="176" y="22" width="8" height="14" fill="${TEAL_L}"/><path d="M180 8V22M175 14h10" stroke="${TEAL_D}" stroke-width="2.6"/>
      <path d="M118 112A22 30 0 0 1 162 112z" fill="${TEAL}"/><path d="M198 112A22 30 0 0 1 242 112z" fill="${TEAL}"/>
      <rect x="112" y="98" width="136" height="${GY - 98}" fill="${TEAL}"/><rect x="112" y="98" width="136" height="6" fill="${TEAL_D}"/>
      ${[0, 1, 2].map(i => `<path d="${arch(144 + i * 24, 124, 16, GY - 124)}" fill="${DARK}"/>`).join('')}<rect x="236" y="70" width="18" height="${GY - 70}" fill="${TEAL_D}"/><path d="M236 70A9 14 0 0 1 254 70z" fill="${TEAL_L}"/>`,
  };

  // ---- Street card ----
  const CAST = {
    triangle: () => easel(206, GY) + person(220, GY, RED, { beret: NAVY, k: 0 }) + person(244, GY, BLUE, { k: 1, bag: YEL }) + person(256, GY, STRIPE, { s: .9, h: HAIR[2] }) + tree(272, GY, .8),
    square: () => car(150, GY, BLUE) + msign(250, GY) + person(212, GY, YEL, { k: 0 }) + person(228, GY, RED, { s: .72, h: HAIR[2] }),
    circle: () => person(150, GY, GREEN2, { k: 2, bag: RED, h: HAIR[1] }) + tree(262, GY, .9) + lamp(124, GY) + person(214, GY, BLUE, { k: 1 }),
    pentagon: () => lamp(104, GY) + lamp(256, GY) + person(168, GY, RED, { k: 0, bag: BLUE }) + person(184, GY, YEL, { s: .72, h: HAIR[3] }) + tree(130, GY, .85),
    switch: () => tree(120, GY, 1) + person(196, GY, RED, { k: 1 }) + person(214, GY, BLUE, { k: 0, beret: RED }) + person(230, GY, YEL, { s: .7, h: HAIR[2] }) + tree(262, GY, .85),
  };
  const streetSign = (c, x, y, rad) => {
    const k = rad / 34;
    if (c.shape === 'switch') return `<g transform="translate(${r(x - 33 * k)} ${r(y - 33 * k)}) scale(${r(.66 * k)})">${SWITCH_ICON}</g>`;
    return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${NAVY}"/><circle cx="${x}" cy="${y}" r="${r(rad - 5 * k)}" fill="${WHITE}"/><g transform="translate(${r(x - 25 * k)} ${r(y - 25 * k)}) scale(${r(.5 * k)})">${ICON[c.shape]}</g>`;
  };
  const kerb = (w, y) => `<rect y="${y}" width="${w}" height="10" fill="${STRIPE}"/><rect y="${y + 10}" width="${w}" height="3" fill="${NAVY}"/><rect y="${y + 13}" width="${w}" height="80" fill="${LEMON2}"/>`;
  const jokerStreet = (portrait) => {
    const board = (w, h) => `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="${GOLD}" stroke="${NAVY}" stroke-width="4"/>`;
    const kiosk = (x, y) => `<rect x="${x}" y="${y - 30}" width="40" height="30" fill="${GREEN}"/><path d="M${x - 4} ${y - 30}q24-20 48 0z" fill="${DGREEN}"/><rect x="${x + 11}" y="${y - 22}" width="18" height="22" rx="8" fill="${GOLD}" stroke="${NAVY}" stroke-width="2"/>`;
    if (portrait) {
      return `<rect width="200" height="280" fill="${LEMON}"/><g transform="translate(-76 40)">${sunBack()}${roofline()}${MON.joker()}</g>
        <rect x="33.5" y="60" width="5" height="140" fill="${DGREEN}"/><rect x="161.5" y="60" width="5" height="140" fill="${DGREEN}"/>
        <g transform="translate(8 12)">${board(184, 58)}<g transform="translate(5 5) scale(.69)">${jokerRow(NAVY)}</g></g>
        ${kiosk(60, 200)}${car(112, 200, GOLD)}${person(104, 200, RED)}${kerb(200, 200)}`;
    }
    return `<rect width="280" height="200" fill="${LEMON}"/>${sunBack()}${roofline()}<g transform="translate(0 6)">${MON.joker()}</g>
      <rect x="33.5" y="86" width="5" height="${GY - 86}" fill="${DGREEN}"/><rect x="241.5" y="86" width="5" height="${GY - 86}" fill="${DGREEN}"/>
      <g transform="translate(12 10)">${board(256, 76)}<g transform="translate(0 2)">${jokerRow(NAVY)}</g></g>
      ${kiosk(70, GY)}${person(128, GY, RED)}${car(152, GY, GOLD)}${kerb(280, GY)}`;
  };
  const streetArt = (c, portrait) => {
    if (c.shape === 'joker') return jokerStreet(portrait);
    const body = `${sunBack()}${cloud(30, 24)}${cloud(226, 14, .8)}${roofline()}${MON[c.shape]()}${CAST[c.shape]()}`;
    if (portrait) {   // 200 x 280: monument on top, the sign on the pavement below
      return `<rect width="200" height="280" fill="${LEMON}"/><g transform="translate(-80 40)">${body}</g>${kerb(200, 200)}${streetSign(c, 100, 246, 30)}`;
    }
    return `<rect width="280" height="200" fill="${LEMON}"/>${body}<rect x="49.8" y="120" width="4.4" height="${GY - 120}" fill="${NAVY}"/><path d="M44 ${GY}q8-10 16 0z" fill="${NAVY}"/>${streetSign(c, 52, 86, 36)}${kerb(280, GY)}`;
  };

  // ---- Metro cards ----
  // the station wall: bevelled white tiles under an enamel name plate
  const tileWall = (w, y0, y1) => `<rect y="${y0}" width="${w}" height="${y1 - y0}" fill="${TILE}"/>`
    + range(Math.ceil((y1 - y0) / 9), j => `<path d="M0 ${y0 + (j + 1) * 9}H${w}" stroke="${TILE_L}" stroke-width="1"/>`)
    + range(Math.ceil(w / 16) + 1, i => range(Math.ceil((y1 - y0) / 9), j => `<path d="M${i * 16 + (j % 2) * 8} ${y0 + j * 9}v9" stroke="${TILE_L}" stroke-width="1"/>`));
  // enamel name plate with the line diagram: the card's symbol is the station on the line
  const plate = (w, y0, h, c, cx) => {
    const mid = y0 + h / 2, joker = c.shape === 'joker';
    const stations = [20, 56, w - 56, w - 20].map(x => `<circle cx="${x}" cy="${mid}" r="5.6" fill="${WHITE}" stroke="${NAVY}" stroke-width="2.4"/>`).join('');
    const centre = joker ? `<g transform="translate(${r(cx - 120)} ${r(mid - 29)}) scale(.94)">${jokerRow(WHITE)}</g>`
      : `<circle cx="${cx}" cy="${mid}" r="${r(h * .4)}" fill="${RED}"/><circle cx="${cx}" cy="${mid}" r="${r(h * .4 - 5)}" fill="${WHITE}"/><g transform="translate(${r(cx - h * .4 * .72)} ${r(mid - h * .4 * .72)}) scale(${r(h * .4 * 1.44 / 100)})">${ICON[c.shape]}</g>`;
    return `<rect x="5" y="${y0}" width="${w - 10}" height="${h}" rx="9" fill="${ROYAL}" stroke="${WHITE}" stroke-width="3"/><rect x="9" y="${y0 + 4}" width="${w - 18}" height="${h - 8}" rx="6" fill="none" stroke="${WHITE}" stroke-width="1" opacity=".7"/>
      ${joker ? '' : `<rect x="14" y="${mid - 4}" width="${w - 28}" height="8" rx="4" fill="${WHITE}"/><rect x="14" y="${mid - 1.6}" width="${w - 28}" height="3.2" rx="1.6" fill="${RED}"/>${stations}`}${centre}`;
  };
  const FL = 150;   // platform floor line (feet)
  const floor = (w, y, below = 40) => `<rect y="${y}" width="${w}" height="26" fill="#9db4cc"/><rect y="${y}" width="${w}" height="3" fill="#7e98b4"/><rect y="${y + 20}" width="${w}" height="5" fill="${YEL}"/>${range(Math.ceil(w / 8), i => `<rect x="${i * 8 + 1}" y="${y + 20}" width="4" height="5" fill="#d4a90f"/>`)}
    <rect y="${y + 26}" width="${w}" height="${below}" fill="${BLUE}"/><rect y="${y + 26}" width="${w}" height="3" fill="${WHITE}"/>${range(Math.ceil(w / 22), i => `<rect x="${i * 22 + 4}" y="${y + 40}" width="14" height="4" rx="2" fill="${WHITE}" opacity=".5"/>`)}`;
  const gate = (x) => `<g transform="translate(${x} ${FL})"><rect x="-10" y="-26" width="20" height="26" rx="2" fill="${GREEN}" stroke="${NAVY}" stroke-width="2"/><rect x="-6" y="-22" width="12" height="9" fill="${GLASS}"/><path d="M-4 -8h8" stroke="${WHITE}" stroke-width="2"/></g>`;
  const bench = (x, w = 40) => `<g transform="translate(${x} ${FL})"><rect x="0" y="-12" width="${w}" height="5" rx="2.5" fill="${GREEN}" stroke="${NAVY}" stroke-width="1.2"/><path d="M5 -7V0M${w - 5} -7V0" stroke="${NAVY}" stroke-width="2"/></g>`;
  const sortie = (x, y) => `<g transform="translate(${x} ${y})"><rect width="44" height="16" rx="3" fill="${GREEN}" stroke="${WHITE}" stroke-width="1.6"/><path d="M8 8h16M19 4l5 4-5 4" stroke="${WHITE}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="35" cy="8" r="2.6" fill="${WHITE}"/></g>`;
  const mapBoard = (x, y) => `<g transform="translate(${x} ${y})"><rect width="80" height="30" rx="2" fill="${WHITE}" stroke="${NAVY}" stroke-width="2.4"/><circle cx="14" cy="15" r="8.5" fill="${RED}"/><path d="M10 19v-8l4 5 4-5v8" fill="none" stroke="${WHITE}" stroke-width="2" stroke-linejoin="round"/><path d="M28 22L42 10L56 17L74 7M28 12L46 20L74 22" fill="none" stroke="${BLUE}" stroke-width="2"/><path d="M42 5V26" stroke="${GREEN}" stroke-width="2"/><circle cx="42" cy="10" r="2.4" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.2"/><circle cx="56" cy="17" r="2.4" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.2"/></g>`;
  const clock = (x, y) => `<path d="M${x} ${y - 9}v5" stroke="${NAVY}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="7" fill="${WHITE}" stroke="${NAVY}" stroke-width="2"/><path d="M${x} ${y}v-4M${x} ${y}h3" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>`;
  const stairs = (x) => `<g transform="translate(${x} 0)"><path d="M0 ${FL}L58 ${FL - 52}V${FL}Z" fill="${WHITE}" stroke="${NAVY}" stroke-width="2" stroke-linejoin="round"/>${range(6, i => `<path d="M${i * 9 + 2} ${FL}V${r(FL - i * 8.7 - 3)}" stroke="${TILE_L}" stroke-width="1.6"/>`)}<path d="M-2 ${FL - 14}L58 ${FL - 70}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/></g>`;
  const guimard = (x) => `<g transform="translate(${x} ${FL})"><path d="M0 0V-58" stroke="${DGREEN}" stroke-width="3.4"/><path d="M0 -58q-16-2-18 12M0 -58q16-2 18 12" stroke="${DGREEN}" stroke-width="2.6" fill="none"/><circle cx="-18" cy="-44" r="5" fill="${GOLD}"/><circle cx="18" cy="-44" r="5" fill="${GOLD}"/><path d="M-9 0q9-12 18 0z" fill="${DGREEN}"/></g>`;
  // platform people are drawn a little bigger than the street ones
  const mp = (x, y, c, o = {}) => person(x, y, c, { ...o, s: (o.s || 1) * 1.3 });
  const msit = (x, c, o = {}) => person(x, FL - 5, c, { ...o, s: 1.15 });
  const SCENE = {
    circle: () => guimard(30) + bench(54) + msit(66, RED, { k: 0, bag: YEL }) + msit(84, BLUE, { k: 2, h: HAIR[1] }) + clock(176, 104) + mp(204, FL, YEL, { k: 1, bag: RED }) + mp(222, FL, GREEN2, { s: .7, h: HAIR[2] }) + sortie(226, 96),
    triangle: () => gate(80) + gate(116) + mp(98, FL, RED, { k: 0, bag: BLUE }) + sortie(34, 98) + mp(168, FL, YEL, { k: 1 }) + mp(186, FL, BLUE, { s: .72, h: HAIR[2] }) + bench(212, 44) + msit(222, GREEN2, { k: 0, beret: RED }),
    square: () => stairs(26) + mp(72, FL, RED, { k: 2, h: HAIR[1] }) + mp(120, FL, YEL, { k: 0, bag: BLUE }) + mp(138, FL, BLUE, { s: .72, h: HAIR[2] }) + gate(190) + mp(212, FL, GREEN2, { k: 1 }) + sortie(218, 98),
    pentagon: () => mapBoard(24, 92) + bench(28, 44) + msit(38, BLUE, { k: 1 }) + msit(56, RED, { k: 0, h: HAIR[2] }) + clock(150, 104) + mp(168, FL, YEL, { k: 0, bag: RED }) + mp(186, FL, GREEN2, { s: .72, h: HAIR[3] }) + gate(236) + mp(212, FL, RED, { k: 2 }),
    joker: () => {
      const wn = (x) => `<rect x="${x}" y="100" width="30" height="26" rx="4" fill="${GLASS}" stroke="${NAVY}" stroke-width="2.4"/><path d="M${x + 4} 106l8-4M${x + 6} 116l14-10" stroke="${WHITE}" stroke-width="2" opacity=".8"/>`;
      return `<rect x="-6" y="90" width="270" height="62" rx="16" fill="${WHITE}" stroke="${NAVY}" stroke-width="3"/><rect x="-6" y="130" width="270" height="9" fill="${BLUE}"/>
        ${[8, 52, 96, 140, 184].map(wn).join('')}${[41, 85, 129, 173].map(x => `<rect x="${x}" y="98" width="8" height="42" fill="${TILE_L}" stroke="${NAVY}" stroke-width="1.6"/>`).join('')}
        <path d="M214 90h22q22 4 28 30v22h-50z" fill="${BLUE}" stroke="${NAVY}" stroke-width="3"/><path d="M222 100h16q14 3 18 16h-34z" fill="${GLASS}" stroke="${NAVY}" stroke-width="2"/><circle cx="252" cy="134" r="4" fill="${GOLD}"/>
        ${[34, 118, 200].map(x => `<circle cx="${x}" cy="153" r="7" fill="${NAVY}"/><circle cx="${x}" cy="153" r="2.6" fill="${TILE_L}"/>`).join('')}`;
    },
  };
  const metroArt = (c, portrait) => {
    if (portrait) {   // 200 x 280: plate on top, the station wall and scene below
      const k = c.shape === 'joker' ? .74 : .85, tx = c.shape === 'joker' ? 4 : -20, ty = r(280 - (FL + 26 + 70) * k);
      const plateArt = c.shape === 'joker'
        ? `<rect x="5" y="10" width="190" height="96" rx="9" fill="${ROYAL}" stroke="${WHITE}" stroke-width="3"/><rect x="9" y="14" width="182" height="88" rx="6" fill="none" stroke="${WHITE}" stroke-width="1" opacity=".7"/><g transform="translate(10 32) scale(.72)">${jokerRow(WHITE)}</g>`
        : plate(200, 10, 96, c, 100);
      return `<rect width="200" height="280" fill="${BLUE}"/>${tileWall(200, 118, 250)}<rect y="112" width="200" height="6" fill="${NAVY}"/>
        <g transform="translate(${tx} ${ty}) scale(${k})">${floor(280, FL, 70)}${SCENE[c.shape]()}</g>${plateArt}`;
    }
    return `<rect width="280" height="200" fill="${BLUE}"/>${tileWall(280, 88, 160)}<rect y="84" width="280" height="5" fill="${NAVY}"/>
      ${floor(280, FL)}${SCENE[c.shape]()}${plate(280, 8, 68, c, 140)}`;
  };

  const artCache = new Map();
  const drawCard = (c, portrait) => `<svg aria-hidden="true" viewBox="0 0 ${portrait ? '200 280' : '280 200'}" preserveAspectRatio="xMidYMid slice">${c.kind === 'street' ? streetArt(c, portrait) : metroArt(c, portrait)}</svg>`;
  // portrait: the tall layout used on phones held upright
  const artFor = (c, portrait = false) => {
    const key = `${c.kind}:${c.shape}:${portrait ? 'p' : 'l'}`;
    if (!artCache.has(key)) artCache.set(key, drawCard(c, portrait));
    return artCache.get(key);
  };

  window.NSPArt = { ICON, artFor };
})();
