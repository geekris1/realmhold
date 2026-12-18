// All coordinates are in the caller's 100 × 100 viewport. No shared SVG defs.
const ink = '#183b48';
const gold = '#ffbe43';
const light = '#fff2a0';
const brass = '#c47124';
const jade = '#30bda6';
const pine = '#116577';
const red = '#ee5040';
const ivory = '#fff9da';
const ice = '#94faff';

const p = (fill: string, d: string, w = 3.4, stroke = ink) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const f = (fill: string, d: string) => `<path d="${d}" fill="${fill}"/>`;
const s = (stroke: string, w: number, d: string) => p('none', d, w, stroke);
const oval = (x: number, y: number, rx: number, ry: number, fill: string, w = 3, stroke = ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const dot = (x: number, y: number, r: number, fill: string, w = 3, stroke = ink) =>
  oval(x, y, r, r, fill, w, stroke);
const group = (art: string, transform = '') =>
  `<g stroke-linejoin="round" stroke-linecap="round"${transform ? ` transform="${transform}"` : ''}>${art}</g>`;
const at = (x: number, y: number, scale: number, art: string, angle = 0) =>
  group(art, `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
const pair = (left: string) => left + group(left, 'translate(100 0) scale(-1 1)');
const star = (x: number, y: number, size: number, color = light) =>
  at(x, y, size / 10, f(color, 'M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12Z'));

// Octagonal masonry with a bevel, a shadowed right face and a bronze boss.
function plinth(top: string, wall: string, shade: string) {
  return p(wall, 'M12 78L26 69H74L88 78V87L70 96H30L12 87Z') +
    f(shade, 'M13 81L30 87H69L87 81V86L69 94H30L13 86Z') +
    p(top, 'M12 78L27 69H73L88 78L69 87H31Z', 2.7) +
    s(ink, 2.5, 'M31 87V95M69 87V95M21 83V90M79 83V90') +
    s(ivory, 2, 'M22 77L31 73H51M32 89H41') +
    p(gold, 'M42 86L50 82L58 86V92L50 96L42 92Z', 2.4) +
    f(light, 'M44 87L50 84L56 87L50 89Z');
}

// Swept hip roofs, drawn around the crest at (0,0).
function roof(tile: string, shadow: string, ridge: string) {
  return p(shadow, 'M-45 13Q-29 17-8 1H8Q29 17 45 13L40 23L22 29H-22L-40 23Z', 4) +
    p(tile, 'M-45 12Q-28 22-7 0H7Q28 22 45 12L41 19L21 24H-21L-41 19Z', 3.2) +
    f(shadow, 'M5 2Q15 15 38 18L21 22H-17Q-3 17 5 2Z') +
    s(ridge, 2.5, 'M-37 18Q-21 19-10 9M-6 4L-20 22M6 4L20 22M-5 4H5') +
    s(gold, 3, 'M-43 15L-39 19L-21 24H21L39 19L43 15') +
    s(light, 1.8, 'M-40 18L-22 22H-8');
}

const archer = group(
  plinth('#e4e1c0', '#9fbabe', '#587687') +
  p('#d8c9a1', 'M24 39H76L81 77L66 85H34L19 77Z') +
  f('#82939a', 'M24 43H75L79 76L66 82L63 56H36L34 83L21 76L24 65H33L34 58L23 56Z') +
  s(ink, 2.4, 'M34 81L36 56M66 81L64 56M24 70L34 74M66 69L78 65M26 58V64M73 69V75') +
  p('#713729', 'M36 84V69A14 14 0 0 1 64 69V84Z', 3) +
  s('#df8850', 3, 'M42 70V81M50 64V81M58 70V81') +
  p('#ac4b2c', 'M14 39L86 39L82 51L66 57H34L18 51Z') +
  s(gold, 3, 'M17 45L34 51H66L83 45M26 48V52M74 48V52') +
  p(ink, 'M26 43V22H74V43L63 47H37Z') +
  s('#f58143', 5, 'M29 27V42M40 27V44M61 27V44M71 27V42') +
  p(red, 'M45 18V4Q56 0 69 7L61 10L66 15L50 13V18Z', 3) +
  at(47, 11, .95, roof(jade, pine, '#97f4bf')) +
  p(red, 'M39 48H61V69L50 77L39 69Z', 2.8) +
  f(gold, 'M43 56L50 50L57 56L52 55V66L50 70L48 66V55Z') +
  // Recurved bow and a nocked arrow.
  s(ink, 5, 'M22 17L33 65L84 74') +
  s(ivory, 2, 'M22 17L33 65L84 74') +
  p(gold, 'M18 12L31 18Q77 16 81 60L89 76L79 73Q73 29 31 26L21 24Z') +
  s(light, 2.8, 'M26 21Q68 20 77 55') +
  s(ink, 8, 'M28 71L79 20') + s(gold, 3.6, 'M28 71L79 20') +
  p(ivory, 'M92 7L84 31L78 22L68 17Z', 3) +
  f('#74d2d8', 'M90 10L83 27L79 21Z') +
  p(red, 'M37 62L34 75L20 82L24 73L17 74L24 62L35 57Z', 2.8) +
  s(gold, 2.5, 'M24 75L36 62'),
);

const rock = p('#9aa7bc', 'M-22 7L-19-10L-6-21L11-18L22-5L19 11L6 20L-12 18Z') +
  f('#53647f', 'M-20 7L-9 9L6 4L11-15L20-5L17 10L6 18L-11 16Z') +
  f('#e3e6da', 'M-17-9L-6-19L8-16L-3-11L-9-1L-18 2Z') +
  f('#788299', 'M-10 7L-3-8L9-15L4 2Z');

const wheel = dot(0, 0, 17, '#b75d2c', 3.6) + dot(0, 0, 12, '#59392a', 2.6) +
  s('#f9b44b', 3.5, 'M-11 0H11M-6-9L6 9M-6 9L6-9') +
  dot(0, 0, 5, gold, 2.5) + s('#ffce72', 2, 'M-14-4Q-12-13-3-14');

const catapult = group(
  at(73, 68, .86, wheel) +
  p('#d98037', 'M5 61L26 49L91 56L96 68L77 81L7 74Z') +
  f('#803a28', 'M7 64L76 70L93 60L94 67L76 79L8 73Z') +
  s(ink, 2.8, 'M6 62L76 69L92 58M76 69V79') +
  p('#d16f29', 'M32 60L46 29L58 29L79 62L68 65L52 42L44 62Z') +
  p('#8a4228', 'M39 31L49 25L90 61V69L80 72Z') +
  p('#ffc365', 'M19 24L28 14L88 59L80 68Z') +
  s('#ae5325', 3, 'M33 27L76 60') +
  p(red, 'M62 38L71 45L64 55L55 48Z', 2.5) +
  p('#df8440', 'M13 67L37 31L47 31L63 69L50 68L41 46L25 69Z') +
  s('#ffcb6c', 3, 'M19 64L36 39M45 40L55 64') +
  p('#297f87', 'M8 62L26 64L29 77L10 75ZM52 66L72 68V81L54 80Z', 2.7) +
  dot(44, 36, 10, pine) + dot(44, 36, 5, gold, 2) +
  at(25, 22, .88, rock, -15) +
  p('#a04c29', 'M4 25Q20 34 43 21L40 32Q23 47 8 36Z') +
  s(gold, 3.4, 'M7 29Q24 36 41 25M17 34L19 39M30 32L31 36') +
  p(red, 'M46 30Q56 17 71 22L64 26L76 31Q53 26 47 36Z', 2.5) +
  at(22, 75, .94, wheel) + at(69, 79, 1.02, wheel),
);

const shard = p('#43cbff', 'M0-29L17-5L11 15L0 27L-13 12L-17-5Z') +
  f('#2177ca', 'M0 24L3-1L15-5L10 14Z') +
  f(ice, 'M0-26L3-1L-10 0L-15-5Z') +
  f('#e8ffff', 'M0-26L-6-4L-14-5Z') +
  s('#dfffff', 1.8, 'M0 21L-9 1L3-1L13-5');
const snow = [0, 60, 120].map(angle => at(0, 0, 1,
  s('#f4ffff', 4, 'M0-20V20M-5-16L0-11L5-16M-5 16L0 11L5 16'), angle)).join('');

const frost = group(
  plinth(ice, '#78bcd8', '#3762ac') +
  p('#377dc3', 'M25 56H75L69 68L77 77L62 83H38L23 77L31 68Z') +
  s(ice, 3, 'M32 68L41 72H59L68 68M33 76L41 79H59L67 76') +
  pair(at(22, 43, .77, shard, -32)) +
  oval(50, 57, 36, 10, '#78f9ff') +
  p('#318ccc', 'M5 45Q25 63 50 61Q75 63 95 45L88 64L62 72H38L12 64Z') +
  f('#7aecff', 'M9 51Q24 65 51 63L84 57L64 65H35L16 61Z') +
  pair(p('#b1ffff', 'M15 66L25 69L20 81ZM29 70L36 73L33 81Z', 2.3)) +
  at(50, 32, .99, shard) +
  at(50, 31, .57, snow) +
  p(gold, 'M38 62L50 56L62 62L50 76Z', 2.6) +
  f(ice, 'M44 63L50 60L56 63L50 70Z') +
  pair(star(22, 14, 7, '#38bccc') + star(22, 14, 4, '#d9ffff')),
);

const charm = p('#ffe26a', 'M-14-26H14V27L0 22L-14 27Z', 3.2) +
  f('#ffae31', 'M-12-24H12V-16H-12ZM8-16H12V24L0 20L-12 24L8 15Z') +
  s('#b83329', 3.8, 'M-8-18H8M0-13L8-5L0 3L-8-5ZM0 4V15M-8 8L-4 12M8 8L4 12') +
  s(ivory, 2.2, 'M-10-22H6M-10-12V-8');

const talisman = group(
  plinth('#ffd574', '#bf5936', '#763741') +
  p('#a63b30', 'M26 36H74L75 69L81 76L64 83H36L19 76L25 69Z') +
  s(gold, 3, 'M28 48V71L39 77H61L72 71V48M37 74V62M63 74V62') +
  pair(p(red, 'M25 29Q19 56 4 63L13 66L8 78Q34 67 34 37Z', 3) +
    s(gold, 2.5, 'M12 62Q20 57 23 51')) +
  p(gold, 'M42 16L50 3L58 16Z', 3) + dot(50, 8, 5, red, 2.5) +
  at(50, 13, 1, roof('#ed6333', '#9b322d', '#ffd053')) +
  p(gold, 'M38 22H62L79 39V61L62 78H38L21 61V39Z') +
  f(brass, 'M23 59L50 62L77 40V60L61 76H39Z') +
  dot(50, 50, 23, '#72323b', 2.8) +
  s(light, 3.5, 'M26 45V55M74 45V55M30 37L36 31M64 69L70 63') +
  at(50, 50, 1, charm, 12) + star(79, 24, 8) + star(18, 41, 5),
);

const crossbow = group(
  plinth('#c8e2ca', '#7caaa2', '#396775') +
  p('#98402a', 'M23 60H77V75L64 82H36L23 75Z') +
  pair(s(gold, 4, 'M29 62V75M38 65V79')) +
  oval(50, 60, 31, 12, pine) + oval(50, 57, 29, 10, jade) +
  s(ink, 6, 'M8 52L50 71L92 52') + s(ivory, 2.5, 'M8 52L50 71L92 52') +
  pair(p('#ae4d2e', 'M50 28Q26 19 6 39L3 56L14 53Q20 37 50 44Z') +
    p(gold, 'M46 27Q23 21 8 35L4 26L3 48L13 42Q23 29 46 36Z', 2.8) +
    s(light, 2.5, 'M11 36Q20 28 31 29') +
    dot(18, 38, 5, jade, 2.5) +
    p('#d97532', 'M36 27L29 60L42 66H50V27Z', 2.9) +
    s(gold, 3, 'M34 55L39 32')) +
  p('#7a3d2d', 'M41 20H59L62 77L50 88L38 77Z') +
  s('#ed9342', 3.5, 'M43 29V73M57 29V73') +
  pair(p('#90dbd8', 'M29 17L22 32L28 31L32 52L36 51L33 30L40 30Z', 2.7)) +
  s(ink, 9, 'M50 17V72') + s(light, 4, 'M50 17V72') +
  p(ivory, 'M50 3L65 26L50 21L35 26Z', 3.2) +
  f('#46aaa9', 'M50 7V19L61 23Z') +
  p(red, 'M40 56L50 63L60 56V72L50 80L40 72Z', 3) +
  s(gold, 3, 'M42 64L50 70L58 64'),
);

const bolt = p('#ffe141', 'M1-30L-18 4L-4 3L-10 30L19-7L4-5L15-30Z', 3.4) +
  f('#fffabd', 'M2-28L-15 2L-7 1L9-28Z');
const thunder = group(
  plinth('#b5b5f3', '#846ad6', '#533a85') +
  p('#6251ae', 'M25 57H75L70 67L80 77L62 83H38L20 77L30 67Z') +
  s(gold, 3, 'M30 69L41 73H59L70 69M29 76L39 80M71 76L61 80') +
  pair(p('#9573ef', 'M22 60L6 48L15 46L5 18L26 36L19 39L32 50Z', 3) +
    f('#debaff', 'M10 26L22 36L16 39Z') +
    p(gold, 'M11 15L22 18L18 27L9 24Z', 2.6)) +
  p(gold, 'M40 17L50 3L60 17Z') +
  dot(50, 40, 31, '#613798', 3.8) +
  dot(50, 37, 29, gold) + dot(50, 37, 23, '#55367d', 2.5) +
  f('#9062df', 'M30 40A20 20 0 0 1 70 37Q49 26 30 47Z') +
  Array.from({ length: 12 }, (_, i) => at(50, 37, 1, dot(0, -26, 1.8, ink, 0), i * 30)).join('') +
  at(50, 37, .84, bolt, 5) +
  pair(p('#b694ff', 'M6 58L25 62L41 64L49 72H33L16 69Z', 2.8)) +
  p('#ffec82', 'M42 68L50 62L58 68L50 79Z', 2.6) +
  star(34, 28, 5, ivory) + star(64, 47, 4, ivory),
);

// The raised bosses and concave mouth distinguish a bianzhong from a gong.
const chime = p(gold, 'M-4-24H4V-12H-4Z', 3) +
  p('#29ac94', 'M-13-10Q-12-17 0-17Q12-17 13-10L17 18Q0 12-17 18Z') +
  f('#126572', 'M3-15L11-11L15 15L1 13Z') +
  s(gold, 3, 'M-12-8H12M-14 9Q0 5 14 9M0-6V6') +
  p(gold, 'M-17 13Q0 7 17 13L19 20Q0 14-19 20Z', 2.7) +
  [-7, 7].map(x => dot(x, -3, 2, light, 0) + dot(x, 3, 2, gold, 0)).join('');

const bell = group(
  plinth('#ade5c0', '#459d90', pine) +
  pair(p('#a73526', 'M13 24H23V71L29 77L17 82L7 77L13 70Z') +
    s('#ff9653', 3, 'M16 35V69') +
    p(gold, 'M10 69H25L28 76H8Z', 2.7)) +
  p('#8d422b', 'M6 20H94L88 32H12Z') +
  s(gold, 3.5, 'M13 27H87') +
  pair(p(jade, 'M38 21Q23 23 15 13L4 15L11 22L24 26L38 25Z', 3)) +
  p(gold, 'M41 15L50 4L59 15Z') +
  at(50, 11, .79, roof('#31ae8a', pine, '#9de387')) +
  pair(at(29, 47, .65, chime)) +
  at(50, 56, 1.12, chime) +
  p(gold, 'M41 29L50 23L59 29L50 37Z', 2.6) + dot(50, 30, 3, red, 1.5) +
  pair(s('#59e5c8', 3.6, 'M7 39Q2 47 7 56')),
);

const craneRoof = roof('#ffbd32', '#d5711c', '#fff29a');
function story(y: number, scale: number) {
  return at(50, y, scale,
    p('#c13926', 'M-29 18H29V41L16 46H-16L-29 41Z', 4) +
    s(ink, 6, 'M-21 26V37M-10 27V39M0 27V39M10 27V39M21 26V37') +
    s('#ffe997', 2.6, 'M-21 29V35M-10 29V36M0 29V36M10 29V36M21 29V35') +
    p('#fe8c34', 'M-36 33L-18 38H18L36 33L33 40L18 45H-18L-33 40Z', 3.1) +
    craneRoof);
}

const yellowCrane = group(
  p('#acbabe', 'M9 84L30 77H70L91 84V90L72 96H28L9 90Z') +
  f('#eae6cd', 'M11 85L29 80H71L89 85L71 90H29Z') +
  p(gold, 'M46 14L50 3L54 14Z', 2.8) +
  story(48, .98) + story(38, .84) + story(28, .73) + story(18, .62) + story(8, .51) +
  p('#713a2c', 'M42 91V83A8 8 0 0 1 58 83V91Z', 2.5) +
  p(ivory, 'M40 88H60L68 97H32Z', 2.6) + s('#7f9595', 2.3, 'M40 92H60') +
  // A crane banking around the spire.
  p(ivory, 'M6 28L17 23L8 7L22 13L29 21Q37 16 39 9Q44 23 31 27L21 30L14 37L15 29Z', 2.6) +
  f(ink, 'M9 9L20 14L17 18ZM33 18L39 11L39 19Z') + dot(15, 25, 2, red, 0),
);

const threeGorges = group(
  p('#328989', 'M4 64L7 29L18 13L29 24L34 12L43 7L54 28L64 34L72 17L81 11L95 31V64Z') +
  f('#86ce80', 'M8 32L18 16L15 33L26 25L21 46H8ZM29 31L36 13L42 10L39 27L48 33L35 35ZM68 34L74 19L81 14L79 29L91 36Z') +
  f('#175d69', 'M18 38L29 26L27 47ZM41 29L44 14L52 30ZM82 16L93 32V42L87 32Z') +
  p('#56ded8', 'M6 45Q49 24 94 43V61H6Z', 2.8) +
  p('#1ca4cc', 'M5 71L94 65L96 82L76 93L43 97L14 91L4 85Z') +
  p('#abc8ce', 'M4 39Q49 51 96 34V69Q50 89 4 75Z') +
  p('#fff0c5', 'M4 39L10 34Q51 44 89 30L96 34Q50 53 4 39Z', 2.7) +
  f('#547d92', 'M6 45L16 48L12 75L6 73ZM81 44L94 39V67L84 72Z') +
  [0, 1, 2, 3].map(i => at(24 + 15 * i, 49 - i * i * .5, 1,
    p(pine, 'M-5 1L6 0L8 26L-7 27Z', 2.5) +
    f('#e7faff', 'M-4 6L5 5Q5 28 13 34L-9 37Q-3 26-4 6Z') +
    f('#53d9ef', 'M0 9L4 13L7 33L-4 35Z') +
    s(ivory, 2.6, 'M-8 2L-10 22'))).join('') +
  s(ink, 5.5, 'M19 39V27H34V41M64 39V25H79V35') +
  s(red, 3, 'M19 39V27H34V41M64 39V25H79V35') +
  f('#9ff9f7', 'M12 81Q15 73 24 78Q34 72 43 79Q49 73 57 77Q67 69 76 76Q87 70 91 79L76 86L42 92L22 89Z') +
  s('#f5ffff', 3.5, 'M13 83Q17 75 25 79Q33 73 41 80M50 81Q57 74 64 79Q69 71 78 76L87 74M33 88L44 89L61 86'),
);

function badge(color: string, symbol: string) {
  return group(p(color, 'M23 5H77Q95 5 95 23V77Q95 95 77 95H23Q5 95 5 77V23Q5 5 23 5Z', 5) +
    f('#ffffff28', 'M9 23Q9 9 24 9H78L9 78Z') + s('#fff8da99', 3, 'M14 35V24Q14 14 25 14H49') + symbol);
}
const arrow = p(light, 'M-4 28V-7H-12L0-31L12-7H4V28Z', 3) + f(red, 'M0 9L9 18V30L0 24L-9 30V18Z');
const trio = (symbol: string, tilt: number) => at(27, 53, .79, symbol, tilt) +
  at(73, 50, .79, symbol, -tilt) + at(50, 46, 1.1, symbol);
const waves = s(ivory, 5, 'M17 63Q32 47 49 62T83 60M20 77Q33 63 49 77T81 75');
const burst = p(light, 'M50 12L58 38L83 24L69 48L89 60L61 62L58 88L44 67L16 79L31 54L12 35L41 41Z');
const halo = dot(50, 50, 33, 'none', 5, ivory);
const heart = p('#ff7262', 'M50 80C-13 41 30 3 50 36C70 3 113 41 50 80Z');
const plus = p(ivory, 'M40 22H60V40H78V60H60V78H40V60H22V40H40Z');
const shell = p('#85cee6', 'M50 14L80 25Q82 68 50 86Q18 68 20 25Z') + f(ice, 'M50 20L26 29Q27 58 50 78Z');
const slash = s(red, 9, 'M22 78L78 22');
const eye = p(ivory, 'M12 50Q50 2 88 50Q50 98 12 50Z') + dot(50, 50, 14, jade) + dot(50, 50, 6, ink);
const wing = p(ivory, 'M16 78Q33 20 88 18L71 39L83 37L60 56L72 55L43 70Z');
const breeze = s(ivory, 7, 'M16 36H58C91 34 66 8 59 24M25 50H75Q91 49 84 36M16 65H55C84 65 64 91 53 79');
const strike = s(light, 5, 'M16 29L34 47L16 67M39 29L57 47L39 67M62 29L80 47L62 67');
const crystal = at(50, 50, 1.17, shard);
const flakes = at(50, 50, 1.22, snow);
const thunderbolt = at(50, 50, 1.16, bolt);
const gong = at(50, 50, 1.2, chime);
const paper = at(50, 49, 1.24, charm, 14);
const violet = '#7352ad';
const coral = '#c44c40';
const blue = '#2276ae';

export const defenses: Record<string, string> = {
  archer, catapult, frost, talisman, crossbow, thunder, bell, yellowCrane, threeGorges,
  wind: badge(jade, breeze),
  archer_p: badge(brass, trio(arrow, -23)),
  archer_rain: badge(coral, at(50, 50, .94, at(-50, -50, 1, trio(arrow, 0)), 195)),
  archer_pierce: badge(pine, shell + at(51, 48, 1.45, arrow, 43)),
  catapult_p: badge(brass, waves + at(50, 39, 1.12, rock)),
  catapult_boulder: badge(coral, burst + at(50, 45, 1.22, rock)),
  catapult_crush: badge('#b37846', shell + at(51, 47, 1, bolt)),
  frost_p: badge(blue, flakes),
  frost_freeze: badge(pine, trio(shard, -14)),
  frost_field: badge(blue, halo + crystal),
  talisman_p: badge(violet, shell + slash),
  talisman_seal: badge(coral, paper),
  talisman_purify: badge(jade, burst + star(51, 50, 20, ivory)),
  crossbow_p: badge(pine, at(50, 50, 1.37, arrow, 55)),
  crossbow_burst: badge(coral, strike),
  crossbow_pin: badge(brass, halo + at(50, 50, 1.28, arrow, 180)),
  thunder_p: badge(violet, thunderbolt),
  thunder_storm: badge('#503483', trio(bolt, -10)),
  thunder_paralyze: badge(blue, halo + thunderbolt),
  bell_p: badge(pine, gong),
  bell_cleanse: badge(jade, gong + star(72, 30, 14, ivory)),
  bell_resonance: badge(blue, halo + gong),
  'trait-dash': badge(pine, strike),
  'trait-charge': badge(coral, at(50, 50, 1.24, arrow, 90)),
  'trait-stealth': badge(violet, eye + slash),
  'trait-stealGold': badge(brass, dot(48, 51, 29, gold) + p(brass, 'M48 36L63 51L48 66L33 51Z')),
  'trait-pack': badge(coral, at(38, 43, .8, rock) + at(62, 57, .83, rock)),
  'trait-healAura': badge(jade, heart + at(25, 24, .5, plus)),
  'trait-regen': badge('#308859', plus),
  'trait-shield': badge(blue, shell),
  'trait-split': badge(brass, at(30, 50, .78, arrow, -25) + at(70, 50, .78, arrow, 25)),
  'trait-weakenAura': badge(violet, at(50, 50, 1.2, arrow, 180)),
  'trait-silenceTower': badge(violet, gong + slash),
  'trait-stunTower': badge(coral, burst),
  'trait-drainAura': badge(violet, crystal + slash),
  'trait-revive': badge('#238368', halo + heart),
  'trait-summon': badge(violet, halo + plus),
  'trait-dodge': badge(blue, wing),
  'trait-harmless': badge(jade, heart),
  'trait-heads': badge(coral, Array.from({ length: 9 }, (_, i) => dot(28 + i % 3 * 22, 28 + Math.floor(i / 3) * 22, 9, gold)).join('')),
};
