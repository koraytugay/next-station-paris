// Card artwork (inline SVG strings) for Next Station Paris. Pure functions of a card, no game logic.
// Cards are landscape (viewBox 280 x 200); phones held upright get a tall variant (200 x 280) via artFor(card, true).
// Street cards: a teal line-art monument on pale yellow, a symbol sign on a post, flat-vector Parisians and props,
// a red and navy kerb. Metro cards: light blue with navy bands and the symbol, a green platform scene below.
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

  // ---------- people ----------
  // A little Parisian standing on (x, y), about 34 units tall at s = 1. o: c torso colour, p trousers, k skin index,
  // h hair colour, hs hair style, pose, f face left, s scale, bag colour, pack (backpack colour), skirt
  let personScale = 1;   // the street scenes draw their people a bit bigger
  const person = (x, y, o = {}) => {
    const c = o.c || RED, p = o.p || NAVY, sk = SKIN[o.k || 0], h = o.h || NAVY, s = (o.s || 1) * personScale, pose = o.pose || 'stand';
    const ln = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    let g = '';
    if (o.pack) g += `<rect x="-8.6" y="-25" width="5" height="10" rx="2" fill="${o.pack}" stroke="${NAVY}" stroke-width=".8"/>`;
    // legs (seated people have their feet on the floor and their hips 12 units up, on the seat)
    const seated = pose === 'sit' || o.sit;
    if (seated) g += ln('M-1.6 -12L5 -12L5.4 -1.5M1.6 -11.5L7.6 -11.5L8 -1.5', p, 3.1) + ln('M4.4 -0.6h3M7.2 -0.6h3', NAVY, 2.2);
    else if (pose === 'walk' || pose === 'run') g += ln('M-1.5 -13L-5 -1.2M1.5 -13L4.4 -1.2', p, 3.1) + ln('M-6.6 -0.6h3M4 -0.6h3', NAVY, 2.2);
    else g += ln('M-2 -13L-2.4 -1.2M2 -13L2.4 -1.2', p, 3.1) + ln('M-4.4 -0.6h3M2 -0.6h3', NAVY, 2.2);
    // torso (with a skirt or a coat hem)
    const ty = seated ? 1 : 0;
    g += o.skirt
      ? `<path d="M-4.6 ${-12 + ty}L-6.2 ${-9 + ty}H6.2L4.6 ${-12 + ty}V-21.5Q4.6 -25.5 1 -25.5H-1Q-4.6 -25.5 -4.6 -21.5Z" fill="${c}" stroke="${NAVY}" stroke-width=".9"/>`
      : `<path d="M-4.8 ${-11.5 + ty}V-21.5Q-4.8 -25.5 -1 -25.5H1Q4.8 -25.5 4.8 -21.5V${-11.5 + ty}Z" fill="${c}" stroke="${NAVY}" stroke-width=".9"/>`;
    // arms
    const arm = (d) => ln(d, c, 2.7);
    const hand = (hx, hy) => `<circle cx="${hx}" cy="${hy}" r="1.3" fill="${sk}"/>`;
    if (pose === 'wave') g += arm('M-4 -23L-6 -14.5') + hand(-6, -14) + arm('M4 -23L8.6 -31') + hand(8.8, -31.6);
    else if (pose === 'photo') g += arm('M-4 -23L3 -28.5') + arm('M4 -23L6 -28') + `<rect x="4.4" y="-31.4" width="5" height="4" rx=".8" fill="${NAVY}"/><circle cx="8.6" cy="-29.4" r=".9" fill="${GLASS}"/>`;
    else if (pose === 'point') g += arm('M-4 -23L-6 -14.5') + hand(-6, -14) + arm('M4 -23L11 -26') + hand(11.4, -26.2);
    else if (pose === 'paint') g += arm('M-4 -23L-6.5 -15') + hand(-6.6, -14.6) + arm('M4 -23L9 -22L12 -26') + `<path d="M12 -26l2 -3" stroke="${YEL}" stroke-width="1.2" stroke-linecap="round"/>`;
    else if (pose === 'walk' || pose === 'run') g += arm('M-4 -23L-7.6 -16') + hand(-7.8, -15.4) + arm('M4 -23L7.4 -15.6') + hand(7.6, -15);
    else if (seated && pose !== 'read') g += arm('M-3.6 -22.4L1 -15') + hand(1.4, -14.6) + arm('M4 -22.4L7 -15.6') + hand(7.4, -15.2);
    else if (pose === 'read') g += arm('M-4 -23L1 -20') + arm('M4 -23L6 -20') + `<path d="M1 -24.6L4.2 -20L8.4 -23.4L5.2 -27.6Z" fill="${WHITE}" stroke="${NAVY}" stroke-width=".8"/>`;
    else if (pose === 'hold') g += arm('M-4 -23L-6 -14.5') + hand(-6, -14) + arm('M4 -23L8 -17') + hand(8.2, -16.6);
    else g += arm('M-4 -23L-5.6 -14.5') + hand(-5.6, -14) + arm('M4 -23L5.6 -14.5') + hand(5.6, -14);
    if (o.bag) g += ln('M-3.6 -25L4.6 -15.4', NAVY, .8) + `<rect x="3.4" y="-17" width="5.4" height="5" rx="1.2" fill="${o.bag}" stroke="${NAVY}" stroke-width=".8"/>`;
    // head
    g += `<circle cx="0" cy="-29.4" r="4.3" fill="${sk}" stroke="${NAVY}" stroke-width=".9"/><circle cx="1.9" cy="-29.6" r=".6" fill="${NAVY}"/>`;
    const hs = o.hs || 'short';
    if (hs === 'short') g += `<path d="M-4.4 -29.6Q-4.8 -34.6 0 -34.4Q4.4 -34.4 4.4 -30.6Q1.6 -32.2 -1.2 -31.4Q-2.6 -30.2 -4.4 -29.6Z" fill="${h}"/>`;
    else if (hs === 'long') g += `<path d="M-4.6 -29Q-5 -34.8 0 -34.6Q4.6 -34.6 4.4 -30.8Q1.4 -32.4 -1.6 -31.4L-1.4 -25.6H-5.4Z" fill="${h}"/>`;
    else if (hs === 'bun') g += `<path d="M-4.4 -29.6Q-4.8 -34.6 0 -34.4Q4.4 -34.4 4.4 -30.6Q1.6 -32.2 -1.2 -31.4Q-2.6 -30.2 -4.4 -29.6Z" fill="${h}"/><circle cx="-2.4" cy="-35" r="2" fill="${h}"/>`;
    else if (hs === 'beret') g += `<path d="M-5.2 -31.6Q-4 -36.2 1.4 -35.6Q6 -35 5.4 -31.8Q0 -33.2 -5.2 -31.6Z" fill="${h}"/><path d="M0 -35.6v-1.6" stroke="${h}" stroke-width="1.2"/>`;
    else if (hs === 'cap') g += `<path d="M-4.4 -30.2Q-4.6 -34.8 0 -34.6Q4.4 -34.6 4.4 -30.8Z" fill="${h}"/><path d="M2.4 -31.2h5" stroke="${h}" stroke-width="1.4" stroke-linecap="round"/>`;
    else if (hs === 'pony') g += `<path d="M-4.4 -29.6Q-4.8 -34.6 0 -34.4Q4.4 -34.4 4.4 -30.6Q1.6 -32.2 -1.2 -31.4Q-2.6 -30.2 -4.4 -29.6Z" fill="${h}"/><path d="M-4 -32Q-8.4 -31 -7.4 -25.6" fill="none" stroke="${h}" stroke-width="2.2" stroke-linecap="round"/>`;
    if (o.balloon) g += `<path d="M-6 -14Q-9 -30 -6 -44" fill="none" stroke="${NAVY}" stroke-width=".6"/><ellipse cx="-6" cy="-48" rx="4.6" ry="5.4" fill="${o.balloon}" stroke="${NAVY}" stroke-width=".8"/><path d="M-7.6 -50.4q1 -1.6 2.6 -1.8" stroke="${WHITE}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
    if (o.ice) g += `<path d="M7.6 -18L9.4 -12.6L11.2 -18Z" fill="#e8b46a" stroke="${NAVY}" stroke-width=".6"/><circle cx="9.4" cy="-19" r="2.2" fill="#f7a8c4" stroke="${NAVY}" stroke-width=".6"/>`;
    if (o.case) g += `<path d="M9 -15.6v-2.6" stroke="${NAVY}" stroke-width=".9"/><rect x="6.4" y="-15.8" width="6" height="12" rx="1.6" fill="${o.case}" stroke="${NAVY}" stroke-width=".9"/><circle cx="7.6" cy="-2.6" r=".9" fill="${NAVY}"/><circle cx="11.2" cy="-2.6" r=".9" fill="${NAVY}"/>`;
    return `<g transform="translate(${x} ${y}) scale(${o.f ? -s : s} ${s})">${g}</g>`;
  };

  // ---------- street props ----------
  const tree = (x, y, s = 1, bush = YEL) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0V-20M0 -12L-5 -18M0 -15L4 -21" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="-30" r="14" fill="${GREEN}"/><circle cx="-8" cy="-21" r="8" fill="${GREEN}"/><circle cx="7" cy="-22" r="7.5" fill="${GREEN}"/>
    <circle cx="-4" cy="-35" r="5" fill="${GREEN2}"/>
    ${bush ? `<path d="M2 0A10 9 0 0 1 22 0Z" fill="${bush}" stroke="${NAVY}" stroke-width=".9"/>` : ''}</g>`;
  const bush = (x, y, w, c = GREEN2) => `<path d="M${x} ${y}a${w / 2} ${w * .42} 0 0 1 ${w} 0Z" fill="${c}"/>`;
  // ornate green Paris street lamp
  const lamp = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-5 0Q-3.4 -5 -2 -10H2Q3.4 -5 5 0Z" fill="${DGREEN}"/><rect x="-1.3" y="-46" width="2.6" height="37" fill="${DGREEN}"/>
    <rect x="-2.4" y="-22" width="4.8" height="2.2" rx="1" fill="${DGREEN}"/><rect x="-2.2" y="-38" width="4.4" height="2" rx="1" fill="${DGREEN}"/>
    <path d="M0 -44Q-6 -45 -6 -40.5M0 -44Q6 -45 6 -40.5" fill="none" stroke="${DGREEN}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M-3.4 -46H3.4L4.6 -54H-4.6Z" fill="${YEL}" stroke="${NAVY}" stroke-width="1"/><path d="M-5.6 -54H5.6L0 -58.4Z" fill="${DGREEN}"/><circle cx="0" cy="-59.4" r="1.2" fill="${DGREEN}"/></g>`;
  const car = (x, y, c = YEL, taxi = false, f = false) => `<g transform="translate(${x} ${y}) scale(${f ? -1 : 1} 1)">
    <path d="M1 -4Q0 -12 6 -12.6L12.6 -13.2L18 -20.6Q19 -21.8 21 -21.8H36Q38 -21.8 39.4 -20.2L44.6 -13.2H52Q56.6 -13 56.6 -8.4V-5Q56.6 -2.4 54 -2.4H3Q1.2 -2.4 1 -4Z" fill="${c}" stroke="${NAVY}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M19.4 -14L23 -19.6H29V-14ZM31.4 -14V-19.6H37L41 -14Z" fill="${GLASS}" stroke="${NAVY}" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M30.2 -13.6V-4.4M15 -9h3M33.6 -9h3" stroke="${NAVY}" stroke-width=".9" stroke-linecap="round"/>
    <circle cx="54.2" cy="-9.6" r="1.6" fill="${WHITE}" stroke="${NAVY}" stroke-width=".7"/><rect x="1.2" y="-9.4" width="2.4" height="2.4" fill="${RED}"/>
    ${taxi ? `<rect x="25" y="-25" width="9" height="3.4" rx="1" fill="${WHITE}" stroke="${NAVY}" stroke-width=".8"/><path d="M6 -7.4h46" stroke="${NAVY}" stroke-width=".6" stroke-dasharray="1.6 1.6"/>` : ''}
    <circle cx="13" cy="-2.6" r="4.6" fill="${NAVY}"/><circle cx="13" cy="-2.6" r="1.8" fill="#d9dee8"/><circle cx="45" cy="-2.6" r="4.6" fill="${NAVY}"/><circle cx="45" cy="-2.6" r="1.8" fill="#d9dee8"/></g>`;
  const van = (x, y, c = BLUE) => `<g transform="translate(${x} ${y})">
    <path d="M1 -5V-25Q1 -28 4 -28H36Q39 -28 41 -25L47 -15Q48 -13.6 48 -12V-5Q48 -3 46 -3H3Q1 -3 1 -5Z" fill="${c}" stroke="${NAVY}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M37 -25.6H39.6L45 -15.6H37Z" fill="${GLASS}" stroke="${NAVY}" stroke-width=".9" stroke-linejoin="round"/>
    ${range(4, i => `<rect x="${5 + i * 8}" y="-25" width="6" height="8" rx="1" fill="${GLASS}" stroke="${NAVY}" stroke-width=".8"/>`)}
    <path d="M1 -13H48" stroke="${WHITE}" stroke-width="2"/><circle cx="46.2" cy="-9" r="1.4" fill="${WHITE}" stroke="${NAVY}" stroke-width=".6"/>
    <circle cx="11" cy="-3" r="4.4" fill="${NAVY}"/><circle cx="11" cy="-3" r="1.7" fill="#d9dee8"/><circle cx="38" cy="-3" r="4.4" fill="${NAVY}"/><circle cx="38" cy="-3" r="1.7" fill="#d9dee8"/></g>`;
  // a bicycle with a baguette in the basket; the rider is optional
  const bike = (x, y, c = RED) => `<g transform="translate(${x} ${y})">
    <circle cx="0" cy="-6" r="6" fill="none" stroke="${NAVY}" stroke-width="1.6"/><circle cx="20" cy="-6" r="6" fill="none" stroke="${NAVY}" stroke-width="1.6"/>
    <path d="M0 -6L7.4 -6L14 -14.6H5.4ZM14 -14.6L20 -6M5.4 -14.6L4.4 -17.4M2.4 -17.6h4.2M14 -14.6L13.4 -19h3.4" fill="none" stroke="${c}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M16.6 -17.6h6.4l-1 4h-4.6Z" fill="#c98a43" stroke="${NAVY}" stroke-width=".8"/><path d="M18 -17.4l4 -6" stroke="#e7b36a" stroke-width="2.2" stroke-linecap="round"/></g>`;
  // Metro entrance: post with the red M roundel
  const msign = (x, y, h = 40) => `<rect x="${x - 1.3}" y="${y - h}" width="2.6" height="${h}" fill="${NAVY}"/><circle cx="${x}" cy="${y - h - 6}" r="8.4" fill="${RED}" stroke="${WHITE}" stroke-width="2"/><path d="M${x - 3.8} ${y - h - 2.6}V${y - h - 9.6}L${x} ${y - h - 5.4}L${x + 3.8} ${y - h - 9.6}V${y - h - 2.6}" fill="none" stroke="${WHITE}" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/>`;
  // white board with an arrow and two coloured dots, on two legs (like the real cards)
  const mboard = (x, y) => `<path d="M${x + 4} ${y}v-18M${x + 30} ${y}v-18" stroke="${NAVY}" stroke-width="1.6"/>
    <rect x="${x}" y="${y - 30}" width="34" height="13" rx="1.6" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.2"/>
    <path d="M${x + 4} ${y - 27}l5 5M${x + 9} ${y - 25}v3h-3" fill="none" stroke="${NAVY}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${x + 19}" cy="${y - 23.5}" r="2.8" fill="${RED}"/><circle cx="${x + 27}" cy="${y - 23.5}" r="2.8" fill="${BLUE}"/>`;
  // a little green Metro shelter with a yellow door and coloured panels
  const shelter = (x, y) => `<g transform="translate(${x} ${y})">
    <path d="M0 0V-14Q0 -30 16 -30Q32 -30 32 -14V0Z" fill="${GREEN}" stroke="${NAVY}" stroke-width="1.1"/>
    <path d="M10 0V-12Q10 -18 16 -18Q22 -18 22 -12V0Z" fill="${YEL}" stroke="${NAVY}" stroke-width="1"/>
    <rect x="2.6" y="-12" width="5" height="9" fill="${BLUE}" stroke="${NAVY}" stroke-width=".8"/><rect x="24.4" y="-12" width="5" height="9" fill="${RED}" stroke="${NAVY}" stroke-width=".8"/>
    <path d="M16 -30v-4" stroke="${NAVY}" stroke-width="1.2"/><circle cx="16" cy="-35" r="1.6" fill="${RED}"/></g>`;
  // Paris newspaper kiosk: green, domed, with a wall of colourful magazines
  const kiosk = (x, y) => {
    const cols = [RED, YEL, BLUE, WHITE, GREEN2, YEL, RED, BLUE, WHITE, RED, BLUE, YEL];
    return `<g transform="translate(${x} ${y})">
    <rect x="2" y="-30" width="40" height="30" fill="${GREEN}" stroke="${NAVY}" stroke-width="1.1"/>
    <path d="M-3 -30H47L40 -38H4Z" fill="${DGREEN}" stroke="${NAVY}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M10 -38Q22 -52 34 -38Z" fill="${GREEN}" stroke="${NAVY}" stroke-width="1.1"/><path d="M22 -45v-6" stroke="${NAVY}" stroke-width="1.2"/><circle cx="22" cy="-52" r="1.8" fill="${YEL}" stroke="${NAVY}" stroke-width=".7"/>
    ${range(12, i => `<rect x="${6 + (i % 4) * 8}" y="${-26 + Math.floor(i / 4) * 7.4}" width="7" height="6.4" fill="${cols[i]}" stroke="${NAVY}" stroke-width=".7"/>`)}
    <path d="M2 -3H42" stroke="${NAVY}" stroke-width="1"/></g>`;
  };
  // Morris column with posters
  const morris = (x, y) => `<g transform="translate(${x} ${y})">
    <rect x="-8" y="-38" width="16" height="38" fill="${GREEN}" stroke="${NAVY}" stroke-width="1"/>
    <rect x="-6" y="-33" width="12" height="11" fill="${WHITE}" stroke="${NAVY}" stroke-width=".7"/><rect x="-6" y="-20" width="12" height="13" fill="${RED}" stroke="${NAVY}" stroke-width=".7"/>
    <circle cx="0" cy="-28" r="2.6" fill="${YEL}"/><path d="M-4 -12h8M-4 -15h6" stroke="${WHITE}" stroke-width="1"/>
    <path d="M-10 -38H10L8 -41H-8Z" fill="${DGREEN}" stroke="${NAVY}" stroke-width=".8"/><path d="M-7 -41Q0 -52 7 -41Z" fill="${GREEN}" stroke="${NAVY}" stroke-width=".9"/><circle cx="0" cy="-48" r="1.6" fill="${DGREEN}"/></g>`;
  const bench = (x, y, w = 26, h = 14.6) => `<g transform="translate(${x} ${y})"><path d="M2 0V${-h + 2}M${w - 2} 0V${-h + 2}" stroke="${NAVY}" stroke-width="1.6"/>
    <rect x="0" y="${-h}" width="${w}" height="3" rx="1" fill="${GREEN}" stroke="${NAVY}" stroke-width=".8"/><rect x="0" y="${-h - 9}" width="${w}" height="3" rx="1" fill="${GREEN}" stroke="${NAVY}" stroke-width=".8"/><path d="M3 ${-h - 6}V${-h}M${w - 3} ${-h - 6}V${-h}" stroke="${NAVY}" stroke-width="1"/></g>`;
  const flag = (x, y, h = 34) => `<path d="M${x} ${y}V${y - h}" stroke="${NAVY}" stroke-width="1.4"/><circle cx="${x}" cy="${y - h - 1}" r="1.2" fill="${YEL}"/>
    <path d="M${x + .7} ${y - h + 1}h6v11h-6Z" fill="${BLUE}"/><path d="M${x + 6.7} ${y - h + 1}h6v11h-6Z" fill="${WHITE}"/><path d="M${x + 12.7} ${y - h + 1}h6v11h-6Z" fill="${RED}"/>
    <path d="M${x + .7} ${y - h + 1}h18v11h-18Z" fill="none" stroke="${NAVY}" stroke-width=".8"/>`;
  const easel = (x, y) => `<g transform="translate(${x} ${y})"><path d="M2 0L6 -24L10 0M6 -24V0" stroke="${NAVY}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <rect x="-1" y="-26" width="14" height="12" fill="${WHITE}" stroke="${NAVY}" stroke-width="1"/><path d="M1 -17L4 -22L7 -18L9 -20L11 -17Z" fill="${TEAL}"/><circle cx="9.4" cy="-22.6" r="1.6" fill="${YEL}"/></g>`;
  const pigeon = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f ? -1 : 1} 1)"><path d="M-4 -3Q-4 -6 0 -6Q2 -8.4 3.6 -6.6L5.2 -6.4L3.8 -5.4Q4 -2 0 -1.6Q-3 -1.4 -5.4 -2.6Z" fill="#8a93b8" stroke="${NAVY}" stroke-width=".7"/><path d="M-1 -1.6v1.6M1 -1.6v1.6" stroke="${RED}" stroke-width=".7"/></g>`;
  const balloon = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0C-12 0 -14 -14 -14 -20A14 14 0 0 1 14 -20C14 -14 12 0 0 0Z" fill="${WHITE}" stroke="${NAVY}" stroke-width="1"/>
    <path d="M0 0C-6 0 -7 -14 -7 -20Q-7 -32 0 -34Q7 -32 7 -20C7 -14 6 0 0 0Z" fill="${RED}"/><path d="M0 0C-12 0 -14 -14 -14 -20Q-14 -30 -7 -32.4Q-10 -28 -10 -20C-10 -12 -6 0 0 0Z" fill="${BLUE}"/>
    <path d="M0 0C12 0 14 -14 14 -20Q14 -30 7 -32.4Q10 -28 10 -20C10 -12 6 0 0 0Z" fill="${BLUE}"/>
    <path d="M0 0C-12 0 -14 -14 -14 -20A14 14 0 0 1 14 -20C14 -14 12 0 0 0Z" fill="none" stroke="${NAVY}" stroke-width="1"/>
    <path d="M-4 0L-3 6M4 0L3 6" stroke="${NAVY}" stroke-width=".7"/><rect x="-3.4" y="6" width="6.8" height="5" rx="1" fill="#c98a43" stroke="${NAVY}" stroke-width=".8"/></g>`;

  // ---------- teal line art ----------
  const GY = 170;   // ground line of the street scenes (shifted down to 176 on the card)
  const LA = `fill="none" stroke="${TEAL}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
  const F = `fill="${LEMON}"`;                       // opaque fill, so a shape hides the lines behind it
  const TF = `fill="${TEAL}" fill-opacity=".2"`;     // a tinted opening (doors, arches)
  const rnd = (x, y, w, h, a = '') => `<path d="M${r(x)} ${r(y)}V${r(y - h + w / 2)}A${r(w / 2)} ${r(w / 2)} 0 0 1 ${r(x + w)} ${r(y - h + w / 2)}V${r(y)}${a.includes('fill') ? 'Z' : ''}" ${a}/>`;
  const ptd = (x, y, w, h, a = '') => `<path d="M${r(x)} ${r(y)}V${r(y - h + w * .7)}Q${r(x)} ${r(y - h + w * .18)} ${r(x + w / 2)} ${r(y - h)}Q${r(x + w)} ${r(y - h + w * .18)} ${r(x + w)} ${r(y - h + w * .7)}V${r(y)}${a.includes('fill') ? 'Z' : ''}" ${a}/>`;
  const ticks = (x0, x1, y, h, step) => { let d = ''; for (let x = x0; x <= x1 + .01; x += step) d += `M${r(x)} ${y}v${h}`; return `<path d="${d}"/>`; };
  const cloud = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0H30Q34 0 33 -4Q32 -8 27 -7Q26 -14 19 -13Q15 -19 9 -15Q3 -16 3 -9Q-3 -9 -2 -4Q-2 0 0 0Z" ${F}/>`;
  const birds = (x, y) => `<path d="M${x} ${y}q2 -2.4 4 0q2 -2.4 4 0M${x + 12} ${y - 6}q1.6 -2 3.2 0q1.6 -2 3.2 0"/>`;
  // a Haussmann block: mansard roof, dormers, chimneys, rows of windows
  const haus = (x, w, h) => {
    const y = GY - h;
    let s = `<path d="M${x} ${GY}V${y}H${x + w}V${GY}" ${F}/><path d="M${x - 1.5} ${y}L${x + 3} ${y - 9}H${x + w - 3}L${x + w + 1.5} ${y}Z" ${F}/>`;
    for (let dx = 5; dx <= w - 9; dx += 9) s += rnd(x + dx, y - 1.5, 4, 5.4);
    s += `<path d="M${x + w - 10} ${y - 9}v-5h5v5M${x + 6} ${y - 9}v-4h4v4"/><path d="M${x} ${y + 3}H${x + w}"/>`;
    for (let yy = y + 7; yy < GY - 9; yy += 11) for (let dx = 4; dx <= w - 7; dx += 7.5) s += `<rect x="${r(x + dx)}" y="${yy}" width="3.4" height="6"/>`;
    return s;
  };

  // ---------- monuments (ground at y 170) ----------
  const MON = {};
  // Arc de Triomphe: attic with shields, relief frieze, archivolt with coffers, sculpture panels on the piers
  MON.square = () => {
    let s = `<path d="M256 46L270 52V170H256" ${F}/>${rnd(259, 170, 8, 40, TF)}<path d="M256 78L270 82M256 116L270 118"/>
      <rect x="108" y="44" width="148" height="126" ${F}/>
      <rect x="104" y="34" width="156" height="10" ${F}/><path d="M104 38H260"/>
      <circle cx="0" cy="0" r="0"/>`;
    for (let x = 114; x <= 250; x += 9.1) s += `<circle cx="${r(x)}" cy="51" r="2.4"/>`;
    s += `<rect x="104" y="57" width="156" height="5" ${F}/>${ticks(107, 257, 62, 2.4, 4)}`;
    // relief frieze: a procession of tiny figures
    let fr = '';
    for (let x = 112; x <= 252; x += 5) fr += `<circle cx="${x}" cy="67.4" r="1.2"/><path d="M${x} 68.8v3.4M${x - 1.6} 74L${x} 72L${x + 1.6} 74"/>`;
    s += `<g stroke-width=".8">${fr}</g><path d="M106 76H258M106 79H258"/>`;
    // pilasters and impost bands
    s += `<path d="M112 79V170M150 79V170M214 79V170M252 79V170M108 116H158M206 116H256M108 162H256"/>`;
    // central arch, archivolt and coffers
    s += `<path d="M150 170V116A32 32 0 0 1 214 116V170"/><path d="M158 170V116A24 24 0 0 1 206 116V170Z" ${TF}/>`;
    for (let i = 1; i < 10; i++) { const a = Math.PI - i * Math.PI / 10; s += `<rect x="${r(182 + 28 * Math.cos(a) - 1.8)}" y="${r(116 - 28 * Math.sin(a) - 1.8)}" width="3.6" height="3.6" transform="rotate(${r(90 - i * 18)} ${r(182 + 28 * Math.cos(a))} ${r(116 - 28 * Math.sin(a))})"/>`; }
    s += `<path d="M178 84h8v5l-4 3l-4 -3Z"/>`;
    // winged Victories in the spandrels
    s += `<circle cx="162" cy="93" r="5"/><circle cx="162" cy="93" r="2.4"/><circle cx="202" cy="93" r="5"/><circle cx="202" cy="93" r="2.4"/>`;
    // sculpture groups on the piers
    const panel = (x) => `<rect x="${x}" y="122" width="30" height="36" ${F}/><rect x="${x}" y="84" width="30" height="24"/>
      <path d="M${x + 6} 156v-12l3 -6l3 6v12M${x + 15} 156v-16l3 -5l3 5v16M${x + 24} 156v-10M${x + 6} 133l9 -6l9 6M${x + 15} 127l-3 -4h6z"/>
      <circle cx="${x + 9}" cy="136" r="2"/><circle cx="${x + 18}" cy="132" r="2"/><circle cx="${x + 24}" cy="143" r="2"/>
      ${range(4, i => `<circle cx="${x + 5 + i * 6.6}" cy="91" r="1.6"/><path d="M${x + 5 + i * 6.6} 93v6M${x + 3 + i * 6.6} 104l2 -5l2 5M${x + 2 + i * 6.6} 95l3 -1l3 1"/>`)}`;
    s += panel(117) + panel(217);
    // the flag under the arch and the eternal flame
    s += `<path d="M182 96V102"/><path d="M176 102h4v14h-4Z" fill="${BLUE}" fill-opacity=".55"/><path d="M180 102h4v14h-4Z" fill="${WHITE}"/><path d="M184 102h4v14h-4Z" fill="${RED}" fill-opacity=".55"/><path d="M176 102h12v14h-12Z"/>`;
    s += `<path d="M178 170v-4h8v4M182 166q-2 -3 0 -6q2 3 0 6" />`;
    return s;
  };
  // Notre-Dame: two towers, lancets, gallery, rose window, gallery of kings, three portals, spire and flying buttresses
  MON.triangle = () => {
    let s = `<path d="M196 76L199 20L202 76M197.6 50h2.8M197 62h4M198.4 36h1.2M199 20v-6M197 16h4"/>
      <path d="M230 82L268 96V170H230" ${F}/>`;
    for (let i = 0; i < 3; i++) { const x = 238 + i * 11; s += `<path d="M${x} 150Q${x + 2} 124 ${x + 9} 112M${x + 9} 112V104l2 -5l2 5V170"/>`; }
    s += `<path d="M230 96L268 108"/>`;
    // towers and centre block
    s += `<rect x="120" y="30" width="32" height="140" ${F}/><rect x="200" y="30" width="32" height="140" ${F}/><rect x="152" y="58" width="48" height="112" ${F}/>`;
    s += `<rect x="118" y="26" width="36" height="4" ${F}/><rect x="198" y="26" width="36" height="4" ${F}/>${ticks(120, 152, 22, 4, 4)}${ticks(200, 232, 22, 4, 4)}<path d="M118 22H154M198 22H234"/>`;
    // tower lancets
    for (const x of [124, 138, 204, 218]) s += ptd(x, 56, 10, 24, TF) + `<path d="M${x + 5} 56V40"/>`;
    // grande galerie across the whole width
    s += `<path d="M120 58H232M120 68H232"/>`;
    for (let x = 122; x < 230; x += 4.8) s += rnd(x, 68, 3.2, 8);
    // rose window and the tower windows beside it
    s += `<rect x="157" y="72" width="38" height="38"/><circle cx="176" cy="91" r="17" ${F}/><circle cx="176" cy="91" r="11.5"/><circle cx="176" cy="91" r="4" ${TF}/>`;
    s += range(12, i => { const a = i * Math.PI / 6; return `<path d="M${r(176 + 4 * Math.cos(a))} ${r(91 + 4 * Math.sin(a))}L${r(176 + 11.5 * Math.cos(a))} ${r(91 + 11.5 * Math.sin(a))}"/><circle cx="${r(176 + 14.3 * Math.cos(a + Math.PI / 12))}" cy="${r(91 + 14.3 * Math.sin(a + Math.PI / 12))}" r="1.7"/>`; });
    for (const x of [124, 138, 204, 218]) s += ptd(x, 108, 10, 32, TF) + `<path d="M${x + 5} 108V86"/><circle cx="${x + 5}" cy="83" r="2"/>`;
    // gallery of kings
    s += `<path d="M120 112H232M120 125H232"/>`;
    for (let x = 122; x < 230; x += 4.4) s += rnd(x, 124, 3, 9) + `<circle cx="${r(x + 1.5)}" cy="118" r=".8"/>`;
    // buttresses between the bays
    s += `<path d="M150 58V170M154 58V170M198 58V170M202 58V170"/>`;
    // three portals with layered pointed arches
    s += ptd(160, 170, 32, 40, F) + ptd(164, 170, 24, 34) + ptd(168, 170, 16, 28, TF) + `<path d="M168 152H184M176 152V170M170 146l6 -8l6 8"/>`;
    s += ptd(124, 170, 24, 34, F) + ptd(128, 170, 16, 28, TF) + `<path d="M128 154H144"/>`;
    s += ptd(204, 170, 24, 34, F) + ptd(208, 170, 16, 28, TF) + `<path d="M208 154H224"/>`;
    return s;
  };
  // Opéra Garnier: stage-house pediment with Apollo, low dome, statue groups, loggia of paired columns, arcade
  MON.circle = () => {
    let s = `<path d="M146 70L184 32L222 70Z" ${F}/><path d="M156 66L184 38L212 66"/>
      <path d="M184 32V22M180 20q4 -6 8 0q0 4 -4 4q-4 0 -4 -4ZM184 16v4"/><circle cx="184" cy="14" r="1.8"/>
      <path d="M146 70l-6 -8q4 -4 8 -1l2 -4M222 70l6 -8q-4 -4 -8 -1l-2 -4"/>`;
    s += `<path d="M150 76Q184 38 218 76Z" ${F}/><path d="M162 76Q170 54 184 49M206 76Q198 54 184 49M184 49V76M174 76Q176 58 184 49M194 76Q192 58 184 49"/><path d="M178 50h12l-2 -5h-8Z" ${F}/><path d="M184 45v-4"/>`;
    // side pavilions
    s += `<rect x="102" y="70" width="20" height="100" ${F}/><rect x="246" y="70" width="20" height="100" ${F}/>`;
    s += rnd(106, 124, 12, 26, TF) + rnd(250, 124, 12, 26, TF) + `<circle cx="112" cy="84" r="4"/><circle cx="256" cy="84" r="4"/><path d="M100 70H124M244 70H268"/>`;
    // attic with garlands and the gilded statue groups on top
    s += `<rect x="122" y="76" width="124" height="16" ${F}/>`;
    let gd = 'M122 86';
    for (let x = 122; x < 246; x += 8) gd += `q4 4 8 0`;
    s += `<path d="${gd}"/>`;
    for (let x = 130; x < 244; x += 16) s += `<circle cx="${x}" cy="81" r="1.6"/>`;
    const grp = (x) => `<path d="M${x - 6} 76v-6h12v6M${x} 70v-10M${x - 4} 70l4 -9l4 9M${x - 1} 62q-6 -5 -9 -1M${x + 1} 62q6 -5 9 -1"/><circle cx="${x}" cy="58" r="2"/>`;
    s += grp(128) + grp(240) + grp(112) + grp(256);
    s += `<path d="M120 92H248M120 95H248"/>`;
    // loggia: paired columns, tall openings, oculi with busts, balustrade
    const bw = 124 / 7;
    for (let i = 0; i < 7; i++) {
      const x = 122 + i * bw;
      s += rnd(x + 4.4, 126, bw - 8.8, 22, TF) + `<circle cx="${r(x + bw / 2)}" cy="100.4" r="3.2"/><circle cx="${r(x + bw / 2)}" cy="100.4" r="1.2"/>`;
    }
    for (let i = 0; i <= 7; i++) { const x = 122 + i * bw; s += `<path d="M${r(x - 1.8)} 97V126M${r(x + 1.8)} 97V126M${r(x - 3)} 97.4h6"/>`; }
    s += `<path d="M120 126H248M120 132H248"/>${ticks(123, 245, 126, 6, 2.6)}`;
    // ground floor arcade and steps
    for (let i = 0; i < 7; i++) { const x = 122 + i * bw; s += rnd(x + 2.6, 166, bw - 5.2, 30, TF); }
    s += `<path d="M98 166H270M94 170H274"/>`;
    return s;
  };
  // the dome building (Invalides / Panthéon): ribbed dome, lantern, colonnaded drum, portico with pediment, wings
  MON.pentagon = () => {
    let s = `<path d="M184 14v-10M181 8h6"/><rect x="179" y="22" width="10" height="13" ${F}/><path d="M179 22Q184 13 189 22M182 22v13M186 22v13"/>
      <path d="M152 78Q152 35 184 35Q216 35 216 78Z" ${F}/>`;
    for (let k = -3; k <= 3; k++) if (k) s += `<path d="M${r(184 + k * 9.6)} 78Q${r(184 + k * 9.2)} 46 ${r(184 + k * 2.4)} 35.6"/>`;
    s += `<path d="M184 35.6V78"/>`;
    for (const k of [-2.5, -.5, 1.5]) s += rnd(184 + k * 9.6 - 1.6, 72, 6, 7);
    s += `<path d="M148 78H220M148 82H220"/>`;
    s += `<rect x="150" y="82" width="68" height="24" ${F}/>`;
    for (let x = 153; x <= 216; x += 6.2) s += `<path d="M${r(x)} 84V106"/>`;
    for (let x = 155; x < 214; x += 12.4) s += rnd(x + 1.2, 102, 4, 12, TF);
    // wings
    s += `<rect x="102" y="114" width="38" height="56" ${F}/><rect x="228" y="114" width="38" height="56" ${F}/><path d="M100 114H142M226 114H268M102 120H140M228 120H266"/>`;
    for (const x0 of [102, 228]) for (let i = 0; i < 4; i++) s += rnd(x0 + 4 + i * 8.6, 140, 5, 13, TF) + `<rect x="${x0 + 4 + i * 8.6}" y="148" width="5" height="12" ${TF}/>`;
    // portico
    s += `<path d="M136 120L184 100L232 120Z" ${F}/><path d="M146 117.4L184 102.6L222 117.4"/><path d="M174 116q10 -9 20 0M180 116v-4M188 116v-4M163 117l5 -3M205 117l-5 -3"/><circle cx="184" cy="109" r="2"/>`;
    s += `<rect x="136" y="120" width="96" height="9" ${F}/><path d="M136 124H232"/>`;
    for (let i = 0; i < 6; i++) { const x = 142 + i * 16.8; s += `<rect x="${r(x - 2.6)}" y="129" width="5.2" height="35" ${F}/><path d="M${r(x - 3.6)} 131H${r(x + 3.6)}M${r(x - 3.6)} 164H${r(x + 3.6)}M${r(x)} 132V162"/>`; if (i < 5) s += rnd(x + 5.4, 164, 6, 18, TF); }
    s += `<path d="M98 164H270M94 167H274M90 170H278"/>`;
    return s;
  };
  // Eiffel Tower, base centred at (cx, base), h tall
  const eiffel = (cx, base, h) => {
    const P1 = base - .27 * h, P2 = base - .52 * h, T = base - .88 * h;
    const wB = .32 * h, w1 = .17 * h, w2 = .085 * h, wT = .022 * h;
    let s = '';
    for (const m of [-1, 1]) {
      s += `<path d="M${r(cx + m * wB)} ${base}Q${r(cx + m * (wB - .03 * h))} ${r(base - .14 * h)} ${r(cx + m * w1)} ${r(P1)}L${r(cx + m * w2)} ${r(P2)}Q${r(cx + m * .05 * h)} ${r(P2 - .18 * h)} ${r(cx + m * wT)} ${r(T)}"/>`;
      s += `<path d="M${r(cx + m * (wB - .1 * h))} ${base}Q${r(cx + m * (wB - .12 * h))} ${r(base - .12 * h)} ${r(cx + m * (w1 - .05 * h))} ${r(P1)}"/>`;
      // lattice on the legs
      for (let i = 0; i < 4; i++) {
        const t0 = i / 4, t1 = (i + 1) / 4, y0 = base - t0 * (base - P1), y1 = base - t1 * (base - P1);
        const xo0 = cx + m * (wB - t0 * (wB - w1)), xo1 = cx + m * (wB - t1 * (wB - w1)), xi0 = xo0 - m * .1 * h * (1 - t0 * .5), xi1 = xo1 - m * .1 * h * (1 - t1 * .5);
        s += `<path d="M${r(xo0)} ${r(y0)}L${r(xi1)} ${r(y1)}M${r(xi0)} ${r(y0)}L${r(xo1)} ${r(y1)}" stroke-width=".8"/>`;
      }
    }
    s += `<path d="M${r(cx - .2 * h)} ${base}Q${cx} ${r(base - .25 * h)} ${r(cx + .2 * h)} ${base}"/>`;
    s += `<rect x="${r(cx - w1 - 3)}" y="${r(P1 - 5)}" width="${r(2 * w1 + 6)}" height="5" ${F}/>${ticks(cx - w1 - 2, cx + w1 + 2, r(P1 - 5), 5, 3)}`;
    s += `<rect x="${r(cx - w2 - 2.4)}" y="${r(P2 - 4)}" width="${r(2 * w2 + 4.8)}" height="4" ${F}/>`;
    for (let i = 1; i < 6; i++) { const y = P1 - i * (P1 - P2) / 6, w = w1 - i * (w1 - w2) / 6; s += `<path d="M${r(cx - w)} ${r(y)}L${r(cx + w)} ${r(y - (P1 - P2) / 6)}M${r(cx + w)} ${r(y)}L${r(cx - w)} ${r(y - (P1 - P2) / 6)}" stroke-width=".7"/>`; }
    for (let i = 1; i < 7; i++) { const y = P2 - i * (P2 - T) / 7, w = w2 - i * (w2 - wT) / 7; s += `<path d="M${r(cx - w)} ${r(y)}H${r(cx + w)}" stroke-width=".8"/>`; }
    s += `<rect x="${r(cx - wT - 1.6)}" y="${r(T - 5)}" width="${r(2 * wT + 3.2)}" height="5" ${F}/><path d="M${cx} ${r(T - 5)}V${r(base - h)}"/>`;
    return s;
  };
  MON.joker = () => eiffel(222, GY, 150);
  // Sacré-Cœur: tall central dome, smaller domes, campanile, portico with equestrian statues
  MON.switch = () => {
    const dome = (cx, base, w, h, lantern) => `<path d="M${cx - w / 2} ${base}C${cx - w / 2} ${base - h * .62} ${cx - w * .3} ${base - h * .92} ${cx} ${base - h}C${cx + w * .3} ${base - h * .92} ${cx + w / 2} ${base - h * .62} ${cx + w / 2} ${base}Z" ${F}/>
      <path d="M${cx} ${base - h}V${base}M${cx - w * .26} ${base}Q${cx - w * .24} ${base - h * .7} ${cx} ${base - h}M${cx + w * .26} ${base}Q${cx + w * .24} ${base - h * .7} ${cx} ${base - h}"/>
      <rect x="${cx - lantern / 2}" y="${base - h - lantern * 1.2}" width="${lantern}" height="${lantern * 1.2}" ${F}/><path d="M${cx - lantern / 2} ${base - h - lantern * 1.2}Q${cx} ${base - h - lantern * 2.2} ${cx + lantern / 2} ${base - h - lantern * 1.2}M${cx} ${base - h - lantern * 2}v-${lantern * .8}"/>`;
    // campanile behind
    let s = `<rect x="238" y="44" width="16" height="80" ${F}/>${rnd(242, 70, 8, 16, TF)}<path d="M238 74H254M238 48H254"/>${dome(246, 44, 16, 16, 4)}`;
    s += dome(158, 84, 18, 20, 4) + dome(214, 84, 18, 20, 4);
    s += `<rect x="124" y="88" width="122" height="82" ${F}/><path d="M122 88H248M122 92H248"/>`;
    s += `<rect x="160" y="62" width="52" height="26" ${F}/><path d="M158 62H214"/>`;
    for (let x = 163; x < 208; x += 8) s += rnd(x, 84, 4.6, 16, TF);
    s += dome(186, 62, 50, 40, 7);
    s += dome(136, 98, 16, 16, 3.4) + dome(236, 98, 16, 16, 3.4);
    // body windows
    for (const x of [130, 140, 226, 236]) s += rnd(x, 136, 5, 20, TF);
    s += `<path d="M124 142H246"/>`;
    // portico with three arches and the two bronze riders
    s += `<rect x="150" y="114" width="72" height="56" ${F}/><path d="M148 114H224M148 118H224"/>`;
    s += rnd(156, 170, 14, 34, TF) + rnd(179, 170, 14, 38, TF) + rnd(202, 170, 14, 34, TF);
    const rider = (x) => `<path d="M${x - 6} 107Q${x - 6} 104 ${x - 2} 104H${x + 3}L${x + 7} 99.6L${x + 10} 101.4L${x + 6} 106Q${x + 5} 108.6 ${x + 1} 108.6H${x - 4}Q${x - 6} 108.6 ${x - 6} 107Z" ${F}/>
      <path d="M${x - 4} 108.6L${x - 5} 114M${x - 2} 108.6L${x - 1} 114M${x + 2} 108.6L${x + 2.6} 114M${x + 4} 108L${x + 6} 113M${x - 6} 106q-3 2 -2.4 6M${x} 104V98.4M${x} 100.6L${x + 3.4} 101.6M${x} 104L${x + 1.4} 107.4"/><circle cx="${x}" cy="96.6" r="1.7"/>`;
    s += rider(160) + rider(214);
    // stairs down the hill
    s += `<path d="M150 170V166H222V170M144 170V168H228"/>`;
    return s;
  };

  // backdrops: rooftops at the sides, clouds, birds
  const BACK = {
    square: haus(60, 34, 78) + haus(266, 30, 100),
    triangle: haus(64, 30, 92) + haus(270, 26, 70),
    circle: haus(64, 30, 84) + haus(272, 30, 104),
    pentagon: haus(60, 34, 96) + haus(272, 24, 80),
    joker: haus(118, 34, 76) + haus(258, 30, 96),
    switch: haus(62, 34, 86) + haus(262, 30, 72),
  };
  const SKY = {
    square: cloud(96, 26, .9) + cloud(240, 22, .8) + birds(52, 20),
    triangle: cloud(80, 28, .8) + cloud(234, 34, 1) + birds(248, 14),
    circle: cloud(84, 26, .9) + cloud(236, 34, .8) + birds(140, 14),
    pentagon: cloud(90, 30, 1) + cloud(230, 24, .8) + birds(254, 40),
    joker: '',
    switch: cloud(84, 30, .9) + cloud(258, 22, .7) + birds(108, 14),
  };
  const lineArt = (c) => `<g ${LA}><g opacity=".55" stroke-width="1">${BACK[c.shape]}</g>${SKY[c.shape]}${MON[c.shape]()}</g>`;

  // the people and props in front of each monument (x from about 70 to 276 is also used by the tall layout)
  const CAST = {
    square: () => van(76, GY, BLUE) + person(174, GY, { c: YEL, pose: 'walk', bag: RED, h: '#5b3a24', hs: 'long', skirt: 1 })
      + person(189, GY, { c: RED, pose: 'walk', k: 1, hs: 'cap', h: NAVY, pack: BLUE }) + pigeon(134, GY) + pigeon(140, GY, 1)
      + msign(204, GY, 44) + mboard(208, GY) + shelter(244, GY),
    triangle: () => easel(80, GY) + person(100, GY, { c: RED, pose: 'paint', f: 1, hs: 'beret', h: NAVY, k: 0 })
      + person(214, GY, { c: BLUE, pose: 'photo', hs: 'short', h: '#6b4226', k: 1, pack: YEL }) + person(228, GY, { c: RED, pose: 'wave', hs: 'bun', h: '#f0b23a', skirt: 1, f: 1 })
      + tree(258, GY, 1.1),
    circle: () => person(92, GY, { c: GREEN2, pose: 'walk', hs: 'pony', h: '#6b4226', bag: YEL, k: 2 }) + bike(196, GY, RED)
      + person(226, GY, { c: YEL, pose: 'hold', hs: 'short', h: NAVY, f: 1, k: 1 }) + person(236, GY, { c: BLUE, s: .7, hs: 'short', h: '#f0b23a', ice: 1 })
      + morris(262, GY),
    pentagon: () => tree(84, GY, 1, GREEN2) + lamp(130, GY) + person(208, GY, { c: RED, pose: 'walk', hs: 'short', h: NAVY, k: 1, case: YEL })
      + person(230, GY, { c: BLUE, hs: 'long', h: '#3a2a20', skirt: 1, pose: 'hold', k: 2 }) + person(242, GY, { c: YEL, s: .68, hs: 'bun', h: '#3a2a20', balloon: RED, k: 2 })
      + pigeon(258, GY) + lamp(268, GY),
    switch: () => tree(96, GY, .95) + person(120, GY, { c: GREEN2, pose: 'walk', hs: 'short', h: NAVY, k: 2, bag: RED })
      + bench(198, GY, 40) + person(204, GY, { c: RED, pose: 'sit', hs: 'long', h: '#6b4226', skirt: 1 }) + person(222, GY, { c: BLUE, pose: 'read', sit: 1, hs: 'beret', h: RED, k: 1 })
      + person(252, GY, { c: YEL, s: .7, pose: 'wave', hs: 'pony', h: '#f0b23a', balloon: BLUE }) + bush(258, GY, 26, GREEN) + bush(268, GY, 18, YEL),
  };

  // the symbol sign: white disc with a thick navy ring (or the Railway Switch tile), centred on (x, y)
  const signFace = (c, x, y, rad) => {
    const k = rad / 34;
    return c.shape === 'switch'
      ? `<g transform="translate(${r(x - 34 * k)} ${r(y - 34 * k)}) scale(${r(.68 * k)})">${SWITCH_ICON}</g>`
      : `<circle cx="${x}" cy="${y}" r="${rad}" fill="${WHITE}" stroke="${NAVY}" stroke-width="${r(5.4 * k)}"/><g transform="translate(${r(x - 26 * k)} ${r(y - 26 * k)}) scale(${r(.52 * k)})">${ICON[c.shape]}</g>`;
  };
  const signPost = (c, x, y, rad, ground) => `<rect x="${x - 2.2}" y="${y}" width="4.4" height="${ground - y}" fill="${NAVY}"/><rect x="${x - 4.4}" y="${ground - 3}" width="8.8" height="3" rx="1" fill="${NAVY}"/>${signFace(c, x, y, rad)}`;
  const kerb = (w, y) => `<rect y="${y}" width="${w}" height="6" fill="${STRIPE}"/><rect y="${y + 6}" width="${w}" height="3" fill="${NAVY}"/>`;

  // the joker street card: Eiffel Tower behind a big yellow billboard held up by two ornate lamp posts
  const candelabra = (x, y0, y1) => `<g fill="${DGREEN}"><rect x="${x - 2.4}" y="${y0}" width="4.8" height="${y1 - y0}"/>
    <path d="M${x - 8} ${y1}Q${x - 4} ${y1 - 8} ${x - 3} ${y1 - 16}H${x + 3}Q${x + 4} ${y1 - 8} ${x + 8} ${y1}Z"/>
    <rect x="${x - 4}" y="${y1 - 30}" width="8" height="3" rx="1.4"/><rect x="${x - 3.6}" y="${y0 + 4}" width="7.2" height="3" rx="1.4"/></g>
    <path d="M${x - 3} ${y1 - 12}q-9 -2 -9 -9q0 -4 4 -3M${x + 3} ${y1 - 12}q9 -2 9 -9q0 -4 -4 -3" fill="none" stroke="${DGREEN}" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M${x - 3} ${y1 - 3}q-10 1 -12 -5M${x + 3} ${y1 - 3}q10 1 12 -5" fill="none" stroke="${DGREEN}" stroke-width="1.4" stroke-linecap="round"/>`;
  const billboard = (w, h) => `<rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="10" fill="#ffe925" stroke="${NAVY}" stroke-width="4"/><rect x="7" y="7" width="${w - 14}" height="${h - 14}" rx="6" fill="none" stroke="${NAVY}" stroke-width="1" stroke-dasharray="2 3" opacity=".5"/>`;
  const jokerStreet = (portrait) => {
    if (portrait) {
      return `<rect width="200" height="280" fill="${LEMON}"/>
        <g transform="translate(-6 80)" ${LA}><g opacity=".55" stroke-width="1">${haus(16, 32, 84)}</g>${cloud(18, 66, .8)}${eiffel(140, GY, 150)}</g>
        ${candelabra(28, 92, 250)}${candelabra(172, 92, 250)}
        <g transform="translate(8 14)">${billboard(184, 82)}<g transform="translate(5 9) scale(.69)">${jokerRow(NAVY)}</g></g>
        <g transform="translate(-58 80)">${kiosk(96, GY)}${person(150, GY, { c: RED, pose: 'walk', hs: 'beret', h: NAVY, bag: YEL, s: 1.2 })}${flag(166, GY, 36)}${car(176, GY, YEL, true)}${pigeon(240, GY, 1)}</g>
        ${kerb(200, 250)}`;
    }
    return `<rect width="280" height="200" fill="${LEMON}"/>
      <g transform="translate(0 6)"><g ${LA}><g opacity=".55" stroke-width="1">${BACK.joker}</g>${cloud(236, 100, .7)}${MON.joker()}</g>
      ${candelabra(36, 84, GY)}${candelabra(244, 84, GY)}
      ${kiosk(58, GY)}${person(118, GY, { c: RED, pose: 'walk', hs: 'beret', h: NAVY, bag: YEL, s: 1.2 })}${lamp(136, GY, .8)}${flag(150, GY, 36)}${car(166, GY, YEL, true)}${pigeon(230, GY, 1)}</g>
      <g transform="translate(12 6)">${billboard(256, 80)}<g transform="translate(0 4)">${jokerRow(NAVY)}</g></g>
      ${kerb(280, GY + 6)}`;
  };

  const streetArt = (c, portrait) => {
    if (c.shape === 'joker') return jokerStreet(portrait);
    personScale = 1.22;
    const scene = `${lineArt(c)}${CAST[c.shape]()}`;
    personScale = 1;
    if (portrait) {   // 200 x 280: the scene below, the sign up in the sky on a tall post
      const extra = c.shape === 'circle' || c.shape === 'pentagon' ? balloon(166, 40, .9) : cloud(140, 40, .9).replace('/>', ` ${LA}/>`);
      return `<rect width="200" height="280" fill="${LEMON}"/><g ${LA}>${cloud(70, 24, .7)}${birds(116, 20)}</g>${extra}
        <g transform="translate(-44 93.6) scale(.92)">${scene}</g>
        ${kerb(200, 250)}${signPost(c, 34, 56, 29, 250)}`;
    }
    const extra = c.shape === 'circle' ? balloon(32, 34, .55).replace('translate(32 34)', 'translate(250 64)') : '';
    return `<rect width="280" height="200" fill="${LEMON}"/>${extra}
      <g transform="translate(0 6)">${scene}${signPost(c, 46, 88, 34, GY)}</g>
      ${kerb(280, GY + 6)}`;
  };

  // ---------- Metro cards: light blue with navy bands and the symbol, a green platform below ----------
  const FY = 160;   // feet line on the platform
  const tiles = (x0, x1, y0, y1) => {
    let d = '';
    for (let y = y0 + 6; y < y1; y += 6) d += `M${x0} ${y}H${x1}`;
    for (let y = y0, row = 0; y < y1; y += 6, row++) for (let x = x0 + (row % 2) * 6; x < x1; x += 12) d += `M${x} ${y}v6`;
    return `<path d="${d}" stroke="${WHITE}" stroke-width=".5" opacity=".38" fill="none"/>`;
  };
  // ticket gate: green frame, red header, someone going through
  const door = (x, who = RED) => `<g transform="translate(${x} ${FY})">
    <rect x="0" y="-50" width="28" height="50" fill="${GREEN}" stroke="${NAVY}" stroke-width="1.4"/><rect x="0" y="-50" width="28" height="9" fill="${RED}" stroke="${NAVY}" stroke-width="1.4"/>
    <path d="M5 -45.6h8M16 -45.6l3 0l-1.6 -1.6M19 -45.6l-1.6 1.6" stroke="${WHITE}" stroke-width="1.2" stroke-linecap="round" fill="none"/>
    <rect x="4" y="-37" width="20" height="33" fill="${WHITE}" stroke="${NAVY}" stroke-width="1"/>
    ${person(15, -2, { c: who, pose: 'walk', hs: 'short', h: NAVY, s: .84 })}
    <rect x="4" y="-16" width="20" height="4" fill="${NAVY}"/><circle cx="21" cy="-14" r="1.2" fill="#5ad16a"/></g>`;
  // map board with the red M and a little network
  const mapBoard = (x, y, w = 96) => `<g transform="translate(${x} ${y})">
    <rect x="0" y="0" width="${w}" height="30" rx="1.6" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.4"/><rect x="0" y="0" width="${w}" height="5" fill="${NAVY}"/>
    <circle cx="11" cy="17.4" r="7.4" fill="${RED}"/><path d="M7.4 21V13.6L11 17.6L14.6 13.6V21" fill="none" stroke="${WHITE}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M22 10h10M22 14h7M22 18h10M22 22h6M22 26h9" stroke="${NAVY}" stroke-width="1" opacity=".55"/>
    <path d="M38 24L50 12L62 18L${w - 6} 9" fill="none" stroke="${BLUE}" stroke-width="1.8"/><path d="M40 10L54 22L68 22L${w - 8} 26" fill="none" stroke="${RED}" stroke-width="1.8"/><path d="M58 8V26" stroke="${GREEN}" stroke-width="1.8"/>
    <path d="M44 16L${w - 10} 16" stroke="${YEL}" stroke-width="1.8"/>
    ${[[50, 12], [62, 18], [54, 22], [58, 16], [68, 22], [w - 16, 16]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="${WHITE}" stroke="${NAVY}" stroke-width=".9"/>`).join('')}</g>`;
  // the platform poster, as on the real cards: navy frame, red panel with a heart, the Eiffel Tower on white, a smiley on red
  const poster = (x, y, w = 78, h = 46) => `<g transform="translate(${x} ${y})">
    <rect x="-2" y="-2" width="${w + 4}" height="${h + 4}" rx="1.6" fill="${NAVY}"/>
    <rect x="0" y="0" width="${w}" height="${h}" fill="${NAVY}"/><rect x="${w * .12}" y="${h * .13}" width="${w * .5}" height="2" fill="${WHITE}"/>
    <rect x="0" y="${h * .3}" width="${w}" height="${h * .7}" fill="${WHITE}"/>
    <rect x="0" y="${h * .3}" width="${w * .42}" height="${h * .7}" fill="${RED}"/><rect x="${w * .66}" y="${h * .3}" width="${w * .34}" height="${h * .7}" fill="${RED}"/>
    <path d="M${w * .13} ${h * .78}c-${w * .06} -${h * .08} ${w * .01} -${h * .2} ${w * .05} -${h * .1}c${w * .04} -${h * .1} ${w * .11} .0 ${w * .05} ${h * .1}l-${w * .05} ${h * .1}z" fill="${WHITE}"/>
    <path d="M${w * .5} ${h * .33}L${w * .4} ${h - 1}M${w * .5} ${h * .33}L${w * .6} ${h - 1}M${w * .46} ${h * .62}h${w * .08}M${w * .43} ${h * .8}h${w * .14}" stroke="${NAVY}" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M${w * .42} ${h - 1}q${w * .08} -${h * .22} ${w * .16} 0" stroke="${NAVY}" stroke-width="1.6" fill="none"/>
    <circle cx="${w * .83}" cy="${h * .63}" r="${h * .27}" fill="${WHITE}"/><circle cx="${w * .79}" cy="${h * .57}" r="1.4" fill="${NAVY}"/><circle cx="${w * .87}" cy="${h * .57}" r="1.4" fill="${NAVY}"/>
    <path d="M${w * .77} ${h * .67}q${w * .06} ${h * .13} ${w * .12} 0" stroke="${NAVY}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
  const seat = (x, w = 40) => `<g transform="translate(${x} ${FY})"><path d="M4 0V-8M${w - 4} 0V-8" stroke="${NAVY}" stroke-width="1.6"/><rect x="0" y="-12" width="${w}" height="4" rx="2" fill="${GREEN}" stroke="${NAVY}" stroke-width="1"/></g>`;
  const bin = (x) => `<g transform="translate(${x} ${FY})"><path d="M-4 0V-12M4 0V-12" stroke="${NAVY}" stroke-width="1.2"/><rect x="-5" y="-14" width="10" height="9" rx="2" fill="${GREEN}" stroke="${NAVY}" stroke-width="1"/><path d="M-5 -11h10" stroke="${NAVY}" stroke-width=".8"/></g>`;
  const clock = (x, y) => `<path d="M${x} ${y - 10}v6" stroke="${NAVY}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="6" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.6"/><path d="M${x} ${y}v-3.6M${x} ${y}h2.6" stroke="${NAVY}" stroke-width="1" stroke-linecap="round"/>`;
  const plant = (x) => `<g transform="translate(${x} ${FY})"><path d="M-5 0L-6 -9H6L5 0Z" fill="${RED}" stroke="${NAVY}" stroke-width="1"/><path d="M0 -9Q-2 -20 -8 -22M0 -9Q1 -22 6 -26M0 -9Q4 -16 10 -16" fill="none" stroke="${GREEN}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  // escalator coming down from the upper left
  const escalator = (x) => `<g transform="translate(${x} 0)">
    <path d="M-30 86L28 ${FY + 6}H58L-30 104Z" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M-30 96L42 ${FY + 6}" stroke="${NAVY}" stroke-width=".8" stroke-dasharray="2 2.6"/>
    <path d="M-32 82L30 ${FY - 2}" stroke="${RED}" stroke-width="3" stroke-linecap="round"/><path d="M-32 82L30 ${FY - 2}" stroke="${NAVY}" stroke-width=".7"/>
    ${person(-2, 116, { c: YEL, hs: 'bun', h: '#6b4226', skirt: 1, k: 1 })}${person(14, 134, { c: RED, hs: 'short', h: NAVY, bag: BLUE })}${person(30, 150, { c: BLUE, hs: 'cap', h: RED, k: 2 })}</g>`;
  const SCENE = {
    circle: () => mapBoard(20, 94) + clock(140, 102) + door(196, RED) + door(228, BLUE)
      + person(132, FY, { c: YEL, hs: 'long', h: '#3a2a20', skirt: 1, bag: RED, k: 2 }) + person(150, FY, { c: GREEN2, hs: 'short', h: NAVY, case: RED, f: 1 })
      + person(166, FY, { c: RED, s: .68, hs: 'pony', h: '#f0b23a', ice: 1 }) + bin(262),
    triangle: () => mapBoard(16, 94) + poster(190, 90, 68, 42) + plant(124)
      + seat(30, 44) + person(36, FY, { c: RED, pose: 'sit', hs: 'short', h: NAVY, k: 1 }) + person(52, FY, { c: BLUE, pose: 'sit', hs: 'long', h: '#6b4226', skirt: 1 })
      + seat(142, 44) + person(150, FY, { c: YEL, pose: 'read', sit: 1, hs: 'beret', h: RED }) + person(166, FY, { c: GREEN2, pose: 'sit', hs: 'bun', h: '#3a2a20', k: 2 })
      + person(104, FY, { c: RED, pose: 'walk', hs: 'cap', h: BLUE, pack: YEL }) + person(222, FY, { c: BLUE, hs: 'short', h: NAVY, k: 1, f: 1, case: YEL }) + person(240, FY, { c: YEL, s: .68, pose: 'wave', hs: 'pony', h: '#6b4226' }),
    square: () => escalator(40) + poster(104, 90, 82, 48) + person(196, FY, { c: YEL, pose: 'read', hs: 'short', h: NAVY, k: 1 })
      + person(212, FY, { c: RED, s: .68, hs: 'bun', h: '#f0b23a', ice: 1 }) + door(228, RED) + plant(18),
    pentagon: () => mapBoard(58, 94) + seat(14, 40) + person(20, FY, { c: BLUE, pose: 'read', sit: 1, hs: 'short', h: '#6b4226', k: 2 }) + person(36, FY, { c: RED, pose: 'sit', hs: 'long', h: NAVY, skirt: 1 })
      + person(84, FY, { c: GREEN2, hs: 'short', h: NAVY, pose: 'hold', k: 1 }) + person(96, FY, { c: YEL, s: .68, hs: 'pony', h: '#3a2a20', balloon: RED })
      + person(108, FY, { c: RED, hs: 'bun', h: '#6b4226', skirt: 1, bag: BLUE, f: 1 }) + clock(176, 100) + person(170, FY, { c: BLUE, pose: 'walk', hs: 'cap', h: YEL, pack: RED, k: 2 })
      + door(200, YEL) + door(232, RED),
    joker: () => {
      // a Paris Metro train at the platform: rounded cab on the right, big windows, doors, a blue band
      let t = `<rect x="-6" y="92" width="266" height="64" rx="6" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.6"/>
        <path d="M252 92H262Q280 92 282 118V156H252Z" fill="${WHITE}" stroke="${NAVY}" stroke-width="1.6"/>
        <path d="M258 98H264Q276 100 277 118H258Z" fill="${NAVY}"/><path d="M262 101L272 110" stroke="${GLASS}" stroke-width="1.6" opacity=".7"/>
        <rect x="-6" y="132" width="288" height="9" fill="${BLUE}"/><rect x="-6" y="141" width="288" height="2.4" fill="${NAVY}"/>
        <circle cx="276" cy="128" r="2.6" fill="${YEL}" stroke="${NAVY}" stroke-width=".8"/><rect x="-6" y="92" width="288" height="4" fill="#dfe7f1"/>`;
      for (let i = 0; i < 4; i++) {
        const x = 4 + i * 62;
        t += `<rect x="${x}" y="100" width="24" height="26" rx="4" fill="${NAVY}"/><rect x="${x + 3}" y="103" width="18" height="20" rx="2.6" fill="${SKYB2}"/>`;
        t += `<rect x="${x + 30}" y="98" width="22" height="58" fill="#eef3f9" stroke="${NAVY}" stroke-width="1.2"/><path d="M${x + 41} 98V156" stroke="${NAVY}" stroke-width="1"/><rect x="${x + 32.6}" y="103" width="6.6" height="18" rx="1.6" fill="${SKYB2}"/><rect x="${x + 42.8}" y="103" width="6.6" height="18" rx="1.6" fill="${SKYB2}"/>`;
        t += `<path d="M${x + 6} 121L${x + 17} 105M${x + 11} 121L${x + 19} 110" stroke="${WHITE}" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>`;
        if (i % 2) t += `<circle cx="${x + 7}" cy="115" r="2.6" fill="${NAVY}" opacity=".55"/><path d="M${x + 3} 123q4 -6 8 0Z" fill="${NAVY}" opacity=".55"/>`;
      }
      t += `<rect x="-6" y="156" width="288" height="6" fill="#9aa6bf"/>${range(5, i => `<circle cx="${16 + i * 62}" cy="161" r="3.6" fill="${NAVY}"/><circle cx="${32 + i * 62}" cy="161" r="3.6" fill="${NAVY}"/>`)}`;
      return t;
    },
  };
  // the part of the scene shown on a tall card (200 units wide)
  const PORTRAIT = { circle: [12, .8], triangle: [10, .8], square: [8, .77], pentagon: [8, .8], joker: [82, 1] };   // [first x shown, scale]
  const platform = (w, top, edge) => `<rect y="${top}" width="${w}" height="${edge - 22 - top}" fill="${WALL}"/>${tiles(0, w, top + 8, edge - 22)}
    <rect y="${top}" width="${w}" height="3" fill="${WHITE}"/><rect y="${top + 7}" width="${w}" height="1.6" fill="${WHITE}" opacity=".8"/>
    <rect y="${edge - 22}" width="${w}" height="22" fill="${FLOOR}"/><rect y="${edge - 22}" width="${w}" height="2" fill="${FLOOR2}"/>
    <path d="M0 ${edge - 5}H${w}" stroke="${WHITE}" stroke-width="1.4" stroke-dasharray="1.4 3" stroke-linecap="round"/>
    <rect y="${edge}" width="${w}" height="3" fill="${WHITE}"/>`;
  const track = (w, y, h) => `<rect y="${y}" width="${w}" height="${h}" fill="${SKYB}"/><rect y="${y}" width="${w}" height="3" fill="${SKYB2}"/>
    <path d="M0 ${y + h * .45}H${w}M0 ${y + h * .78}H${w}" stroke="${WHITE}" stroke-width="1.2" opacity=".55"/>
    <path d="${range(Math.ceil(w / 12), i => `M${i * 12 + 4} ${y + h * .38}v${r(h * .48)}`)}" stroke="${SKYB2}" stroke-width="2.4"/>`;
  const metroArt = (c, portrait) => {
    personScale = 1.1;
    const art = metroDraw(c, portrait);
    personScale = 1;
    return art;
  };
  const metroDraw = (c, portrait) => {
    const joker = c.shape === 'joker';
    if (portrait) {   // 200 x 280: bands and sign on top, a vaulted platform, the scene, the track
      const top = joker
        ? `<rect y="34" width="200" height="4" fill="${NAVY}"/><rect y="48" width="200" height="40" fill="${NAVY}"/><rect y="98" width="200" height="4" fill="${NAVY}"/><g transform="translate(6.5 42) scale(.73)">${jokerRow(WHITE)}</g>`
        : `<rect y="24" width="200" height="4" fill="${NAVY}"/><rect y="46" width="200" height="38" fill="${NAVY}"/><rect y="102" width="200" height="4" fill="${NAVY}"/>
          <circle cx="100" cy="65" r="39" fill="${WHITE}" stroke="${NAVY}" stroke-width="5.6"/><g transform="translate(70 35) scale(.6)">${ICON[c.shape]}</g>`;
      return `<rect width="200" height="280" fill="${SKYB}"/>${top}
        ${platform(200, 120, 246)}
        <path d="M-10 136Q100 112 210 136" fill="none" stroke="${WHITE}" stroke-width="2.4" opacity=".85"/>
        ${range(4, i => `<path d="M${28 + i * 48} ${131 - (i === 1 || i === 2 ? 5 : 0)}v5" stroke="${NAVY}" stroke-width="1"/><rect x="${22 + i * 48}" y="${136 - (i === 1 || i === 2 ? 5 : 0)}" width="12" height="3.4" rx="1.6" fill="${YEL}" stroke="${NAVY}" stroke-width=".8"/>`)}
        ${joker ? '' : `<rect x="64" y="146" width="72" height="20" rx="3" fill="${NAVY}"/><rect x="66.4" y="148.4" width="67.2" height="15.2" rx="2" fill="none" stroke="${WHITE}" stroke-width="1.2"/><text x="100" y="160.6" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="11" letter-spacing="1.4" fill="${WHITE}">PARIS</text>`}
        <g transform="translate(${r(-PORTRAIT[c.shape][0] * PORTRAIT[c.shape][1])} ${r(246 - 170 * PORTRAIT[c.shape][1])}) scale(${PORTRAIT[c.shape][1]})">${SCENE[c.shape]()}</g>
        ${track(200, 249, 31)}`;
    }
    const sign = joker
      ? `<g transform="translate(23 14.4) scale(.92)">${jokerRow(WHITE)}</g>`
      : `<circle cx="140" cy="44" r="31" fill="${WHITE}" stroke="${NAVY}" stroke-width="5"/><g transform="translate(116 20) scale(.48)">${ICON[c.shape]}</g>`;
    return `<rect width="280" height="200" fill="${SKYB}"/>
      <rect y="14" width="280" height="4" fill="${NAVY}"/><rect y="30" width="280" height="28" fill="${NAVY}"/><rect y="70" width="280" height="4" fill="${NAVY}"/>
      ${platform(280, 84, 170)}${SCENE[c.shape]()}${track(280, 173, 27)}${sign}`;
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
