// 100 × 100，朝左。只拼装几何图元，不依赖页面样式、外部资源或全局 SVG id。
const ink = '#183b48';
const ivory = '#fff4ce';
const gold = '#ffbf36';
const jade = '#42e0c6';

const sprite = (...layers: string[]) =>
  `<g stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${layers.join('')}</g>`;
const shape = (fill: string, d: string) => `<path fill="${fill}" d="${d}"/>`;
const facet = (fill: string, d: string) => `<path stroke="none" fill="${fill}" d="${d}"/>`;
const line = (d: string, width = 2.5, color = ink) =>
  `<path fill="none" stroke="${color}" stroke-width="${width}" d="${d}"/>`;
const oval = (fill: string, x: number, y: number, rx: number, ry = rx) =>
  `<ellipse stroke="none" fill="${fill}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;

// 亮色虹膜在缩小时留成下弦月，瞳孔和主高光均向前偏。
function eye(x: number, y: number, r: number, iris = gold) {
  return [
    oval(ink, x, y, r, r * 1.07),
    oval(iris, x, y, r * .79, r * .85),
    oval(ink, x - r * .13, y - r * .14, r * .63, r * .69),
    oval('#fff', x - r * .33, y - r * .42, r * .3),
    oval('#fff', x + r * .27, y + r * .24, r * .13),
  ].join('');
}

const crown = sprite(
  shape(gold, 'M26 33L19 7L39 17L50 3L61 17L81 7L74 33Z'),
  facet('#e37d22', 'M28 26H73L72 31H28Z'),
  shape('#ed4841', 'M44 21L50 14L56 21L50 28Z'),
);

function deer(goat: boolean) {
  const fur = goat ? '#576071' : '#b37543';
  const shade = goat ? '#32354b' : '#80462d';
  return sprite(
    shape(shade, 'M38 61L52 85L40 92L28 69M74 55L69 84L81 87L89 63'),
    shape(fur, 'M34 42Q52 28 78 41L94 34L86 50Q94 62 82 72L92 86L82 93L63 70L43 73L28 91L16 86L29 67Z'),
    facet(shade, 'M33 63L52 58L64 60L80 50L75 70L63 66L42 72L30 78Z'),
    ...[53, 63, 73].map((x) => oval(ivory, x, x === 63 ? 45 : 49, 3, 2)),
    goat ? shape('#dfbe88', 'M17 32Q16 6 39 5L28 15L27 30M33 30Q42 5 65 10L48 19L45 35Z')
      : shape(fur, 'M17 30Q4 21 9 8Q27 8 29 29Z'),
    shape(fur, 'M16 29Q24 19 39 27Q51 14 65 22Q60 35 46 37L51 54L37 70L29 66Q5 69 4 53L13 43Z'),
    facet('#fff0c9', 'M6 55L23 47L39 56L30 65Q8 66 6 55Z'),
    shape(goat ? shade : ivory, goat ? 'M17 61L31 64L21 80Z' : 'M14 58L23 58L17 74Z'),
    oval(ink, 10, 53, 6, 4), eye(29, 41, 9, goat ? gold : jade),
    line('M18 30L37 35', 3),
    line('M20 86L27 89M83 90L90 86', 4),
  );
}

function bird(eagle: boolean) {
  const wing = eagle ? '#a25b2b' : '#30415e';
  const feather = eagle ? '#e9a137' : '#488c91';
  return sprite(
    line('M57 65L90 82M55 70L86 88', 4, eagle ? gold : '#df4e35'),
    shape(wing, 'M48 56L38 12L55 24L58 14L73 49L87 56L95 71L68 67Q57 86 33 70L24 52L42 45Z'),
    facet(ivory, 'M28 53L60 66L73 64Q52 83 34 68Z'),
    shape(eagle ? '#ffcd5f' : wing, 'M9 44Q13 26 30 30L45 26L41 39L49 52L35 57L19 54Z'),
    shape(eagle ? '#ffaf25' : '#ff6335', eagle ? 'M19 49Q2 43 4 66Q9 55 21 58Z' : 'M17 47L2 68L23 54Z'),
    eye(24, 43, 7, gold),
    line('M16 34L31 38', 3),
    shape(wing, 'M43 53Q48 32 91 6L85 25L96 17L87 38L96 34Q80 64 60 66Z'),
    facet(feather, 'M48 52L84 16L72 38L87 29L69 49L84 44L61 60Z'),
    line('M55 52L63 44M62 56L72 49', 2.5, ivory),
  );
}

function bear(wild: boolean) {
  const fur = wild ? '#a35235' : '#fff9dc';
  const shade = wild ? '#6b322c' : '#90c2d4';
  return sprite(
    shape(shade, 'M27 54L26 84L40 90L52 61L67 89L83 86L75 54Z'),
    shape(fur, 'M29 39Q73 17 86 47L95 76Q87 92 78 77L67 62L64 82L68 92H51L45 68L31 88H13L21 73L21 64L12 78L4 68Z'),
    facet(shade, 'M79 41L89 73L81 74L66 56L61 76L45 66L36 75L26 65L45 47L59 54Z'),
    shape(fur, 'M14 32C2 16 22 7 30 21L45 21C51 5 69 14 62 31C82 71 3 80 9 44Z'),
    wild ? shape('#743c32', 'M15 30L22 13L28 17L38 4L41 14L55 9L61 26L48 21L35 30L31 22Z') : '',
    oval(wild ? '#efaf75' : '#bddcdd', 31, 51, 17, 12),
    eye(21, 38, 6), eye(44, 37, 7),
    oval(ink, 30, 48, 7, 4), line('M30 50V54L25 56M30 54L35 56'),
    line('M81 74L83 79M87 72L89 76M17 83L22 80M54 86L55 90'),
  );
}

export const animals: Record<string, string> = {
  // 野猪 · 火棕鬃脊、翻起的獠牙、卷尾
  boar: sprite(
    line('M81 44Q98 39 91 29C84 22 80 36 89 34Q94 33 96 26', 4),
    shape('#814448', 'M28 60L14 79L25 86L43 71L60 78L58 89H72L78 61Z'),
    shape('#b86a42', 'M24 48Q34 19 64 24C89 25 97 48 86 66L94 82L80 87L68 73Q56 81 44 77L39 92H24L29 70Z'),
    facet('#874348', 'M36 72L62 51L62 64Q85 61 88 44Q91 56 84 66L91 81L81 85L68 71Q48 80 36 72'),
    facet(ink, 'M26 84L42 84L39 93H24ZM78 80L91 75L95 83L80 88Z'),
    shape('#633448', 'M15 42L12 21L28 27L34 13L41 21L55 8L55 19L73 14L68 23L85 25L74 33L82 41L54 46Z'),
    facet('#a95345', 'M33 31L49 16L47 29L64 20L60 29L73 28L63 36Z'),
    shape('#ce7e4b', 'M11 56Q13 32 33 29Q45 26 51 31L68 27Q68 40 59 44L64 55L57 54L61 65L51 63Q35 83 12 71Z'),
    facet('#9d4840', 'M53 35L64 31Q62 39 55 41ZM16 66Q38 70 53 48L52 56L60 58L49 61Q36 80 14 69Z'),
    facet('#ffbc67', 'M16 45L24 34L40 32L27 38L26 45Z'),
    eye(34, 48, 8.1),
    line('M24 40L31 43L43 36', 3.8),
    shape(ivory, 'M27 62Q41 67 47 51Q51 73 30 73Z'),
    shape('#ff9680', 'M4 56Q5 50 14 50L23 52Q31 56 26 67Q24 73 13 72Q1 71 4 56Z'),
    facet('#df5e5e', 'M5 64Q16 70 26 61Q27 71 14 70Q7 70 5 64'),
    oval(ink, 10, 60, 2.3, 4.2), oval(ink, 20, 61, 2.6, 4.5),
    line('M70 44L74 39M76 49L81 43', 3, '#ffc076'),
  ),

  // 小麂 · 细蹄腾跃，额上两道延长的角柄
  muntjac: sprite(
    shape('#a8593f', 'M41 53L30 72L14 67L10 75L32 84L52 67L77 68L91 86L97 80L87 55Z'),
    shape(ivory, 'M74 46Q76 33 94 32Q95 45 82 51Z'),
    shape('#e59448', 'M28 42L48 36L56 47Q81 32 87 52Q92 63 76 69L69 77L81 88L74 94L56 79L62 66L48 68L35 84L17 93L13 86L27 76L34 61Z'),
    facet('#bd603b', 'M39 58Q63 65 81 49L76 60L86 55Q86 64 74 68L67 77L78 87L74 91L59 78L65 63L48 66L38 78Z'),
    facet(ivory, 'M31 46L39 41L46 57L61 60L47 65L37 61Z'),
    facet(ink, 'M12 85L20 80L25 89L16 94ZM69 89L76 82L82 88L74 95Z'),
    oval(ivory, 63, 49, 3), oval(ivory, 72, 47, 2.4), oval(ivory, 69, 54, 2),
    shape('#dc8043', 'M22 34Q6 29 7 15Q22 14 29 29M36 30Q48 12 67 15Q66 35 43 37Z'),
    facet('#ffcf86', 'M42 32Q50 21 62 20Q56 31 42 32M12 20Q21 21 22 29Z'),
    shape('#ffb553', 'M12 44Q13 25 30 24Q49 22 50 40Q51 56 32 59L24 64Q9 67 5 57Q3 51 12 44Z'),
    facet(ivory, 'M7 53Q15 47 24 52L43 49Q39 56 30 57L22 62Q8 65 7 53'),
    line('M19 37L23 25L19 12M32 34L38 21L40 6M38 21L48 13', 4.3, '#69423b'),
    line('M19 12L18 9M40 8L40 6M46 15L49 12', 3, '#ffe1a1'),
    eye(30, 43, 8.7, jade),
    shape(ink, 'M6 52Q11 49 16 52Q12 61 6 55Z'),
    line('M13 60Q19 61 22 57', 2), oval('#f58560', 41, 50, 4, 2),
  ),

  // 豹猫 · 伏低前身，环纹长尾从背后反勾
  leopardcat: sprite(
    shape('#f9aa36', 'M68 54Q90 46 82 26C78 15 67 20 71 26C77 36 62 39 59 25C54 4 86 2 94 24Q104 54 76 68Z'),
    facet('#714142', 'M59 22L70 21Q76 31 68 33Q61 34 59 22M70 10L79 10L77 19L69 19ZM82 25L92 21L95 29L84 33ZM84 41L95 45L91 53L80 47Z'),
    shape('#c06b37', 'M36 68L16 76Q9 82 17 87L44 84L77 83Q96 81 79 69L83 56Z'),
    shape('#ffbf42', 'M30 56Q65 25 83 47Q97 66 78 77L84 82Q88 89 78 89H60Q53 84 62 78L68 74Q53 73 49 80L40 91H21Q15 84 25 80L32 79Z'),
    facet('#e58932', 'M45 59Q68 64 85 51Q91 67 76 75L64 76L69 70Q50 72 43 80Z'),
    facet(ivory, 'M22 89Q22 81 33 81L39 88ZM61 87Q65 79 77 82L82 87Z'),
    line('M66 52Q55 53 61 61M78 59L74 65L79 67M52 48L56 53M73 44L72 49', 4.5, '#684040'),
    shape('#ffb738', 'M10 48Q3 33 11 22Q23 23 27 34L38 34Q45 21 55 23Q61 35 54 47L58 57L52 56L56 65L46 65Q30 82 11 69L5 64L9 60L3 58Z'),
    facet('#985044', 'M12 29L21 37L12 42ZM43 37L52 29L51 43Z'),
    facet('#72403c', 'M18 32L23 34L25 45L20 42ZM30 35H36L31 45ZM45 46L55 44L51 50L44 52ZM43 56L54 54L46 61Z'),
    facet(ivory, 'M8 60L17 55L28 61L44 57L42 66Q27 77 12 68Z'),
    eye(13, 50, 5.8, jade), eye(34, 51, 8.7, jade),
    line('M27 46L39 40M8 43L16 46', 3),
    facet('#84373b', 'M15 59Q19 57 24 59L19 64Z'),
    line('M13 65Q17 67 19 63Q24 68 28 64M36 63L52 61M36 67L49 70', 1.8),
  ),

  // 黄鼬 · 柔长身段和蓬松扫尾，衔一枚方孔钱
  weasel: sprite(
    shape('#ed8926', 'M61 59C86 56 88 42 73 33Q59 24 65 7L72 15L73 8C98 23 111 68 72 76Z'),
    facet('#b74e2d', 'M67 60Q94 55 82 31L91 42L90 33Q106 64 72 73Z'),
    facet('#ffcf47', 'M66 13L73 21L75 13L87 28L79 25L81 35Q67 27 66 13'),
    shape('#a45032', 'M33 57L7 63L6 71L38 70L60 77Q76 95 83 84L74 64Z'),
    shape('#ffb32d', 'M29 37L45 35C45 58 79 37 79 63Q79 78 65 78L67 85Q70 93 51 91Q43 87 55 82L51 73L35 66L30 81L17 85Q11 80 19 75L23 64Z'),
    facet('#d77225', 'M31 54Q47 67 63 54L58 61L75 56Q81 72 65 75L58 72L53 68L41 66Z'),
    facet(ivory, 'M26 42L36 46Q36 59 55 64L49 69Q23 64 26 42'),
    shape('#ffb82b', 'M14 39C7 29 11 18 22 24Q30 19 38 24C47 10 61 26 49 36Q53 51 34 55L17 55Q1 54 4 44Z'),
    oval('#e57038', 44, 28, 5.3, 5.8),
    facet('#ffdc60', 'M13 38Q17 27 31 25L22 33L33 31L20 40Z'),
    facet(ivory, 'M6 45L20 42L30 48L45 43Q39 57 16 53Q7 52 6 45'),
    eye(28, 37, 7.8, '#93eab8'),
    line('M21 31L33 27M10 49Q17 54 25 47', 2.6),
    oval(ink, 8, 44, 5, 3.4),
    shape(gold, 'M27 60A11 11 0 1 1 5 60A11 11 0 1 1 27 60Z'),
    facet('#fff196', 'M7 60A9 9 0 0 1 23 54L9 65Z'),
    facet('#994622', 'M13 56L20 57L19 64L12 63Z'),
  ),

  // 青头潜鸭 · 上拍的黑白翼，翡翠色头与浅色虹膜
  pochard: sprite(
    shape('#5276a2', 'M40 56Q19 40 23 12L42 26L40 16L63 42L65 59Z'),
    facet('#c5e8ee', 'M27 26L43 37L48 51L36 45Z'),
    shape('#72424a', 'M68 65L93 61L87 70L96 72L77 83L59 76Z'),
    shape('#a6563f', 'M23 53L44 42L54 51Q80 49 85 68Q78 90 47 89Q18 88 23 53Z'),
    facet('#fff6df', 'M43 56Q46 68 38 81Q59 95 80 73L61 71Z'),
    facet('#c5d9db', 'M39 80Q55 83 64 77L81 71Q67 92 45 86Z'),
    shape('#305270', 'M46 62C41 45 58 29 78 7L79 22L91 12L87 33L96 26Q96 43 86 51L93 48Q84 72 54 69Z'),
    facet('#537fa3', 'M52 48L75 17L74 35L86 24L81 41L92 34L83 47L60 58Z'),
    facet('#f7fffb', 'M53 47L75 34L71 42L89 35L79 48L64 55L68 49L52 59Z'),
    facet('#27bea8', 'M48 60Q49 44 71 42L62 52L78 50L62 63Z'),
    line('M63 63L74 58M78 57L85 52', 2.4),
    shape('#139483', 'M10 52Q8 32 27 28Q43 24 49 38L54 48L50 47L54 56L45 54Q38 71 19 64Z'),
    facet('#0b626a', 'M13 53L30 58L45 40L44 49L50 51L41 52Q35 68 17 61Z'),
    facet('#63e1b1', 'M14 43Q17 29 35 30L26 36L32 36Z'),
    eye(26, 46, 8.3, '#fff9c9'),
    shape('#93b8ce', 'M14 50L24 56Q15 67 4 61Q1 58 5 56Z'),
    facet(ink, 'M4 56L11 56L8 62L4 61Z'),
  ),

  // 小天鹅 · 长颈呈 S 形，白羽翼端分叉
  swan: sprite(
    shape('#b3dfea', 'M51 66Q30 47 46 9L54 25L60 14L68 53L66 69Z'),
    shape('#fffdf3', 'M11 29C9 13 30 8 38 23C47 41 16 54 34 63Q48 52 71 63L96 54L90 68L96 70Q80 92 50 92C11 93 6 70 17 48Q28 34 16 34Z'),
    facet('#a4d6e3', 'M30 19C45 35 13 53 33 67L47 62L40 73L76 73L90 67Q76 91 49 90Q23 90 17 73Q28 82 42 80C1 66 42 39 30 19'),
    facet('#dff6f6', 'M41 82L73 71L64 80L85 74Q70 86 41 82'),
    shape('#faffff', 'M36 65C30 48 54 42 65 29L82 6L82 26L93 17Q93 34 87 40L97 34Q94 48 84 54L91 53Q81 71 58 75Q43 77 36 65Z'),
    facet('#b2dbea', 'M38 61Q48 72 64 61L56 60L76 49L68 48L89 29L80 46L92 40L73 55L85 56L66 63L77 63Q51 83 38 61'),
    line('M46 57Q56 54 64 46M58 42L76 28M44 65L55 62', 2.6, '#7fbacb'),
    facet('#53d4b6', 'M27 64L33 70L27 79L22 70Z'),
    shape(gold, 'M14 27L21 35L6 43Q1 43 4 37Z'),
    facet(ink, 'M4 37L10 33L10 41L4 43ZM13 26L22 24L21 34Z'),
    eye(23, 26, 7.7, '#65d2f1'),
    oval('#ffa798', 31, 34, 3.8, 2),
  ),

  // 鸳鸯 · 双橙帆、垂颊金羽和白眉
  mandarin: sprite(
    shape('#fa983d', 'M27 76L17 86L34 90L40 76M58 76L51 89L70 87L67 74Z'),
    shape('#1b696c', 'M58 58L94 41L88 55L97 54L82 74L66 76Z'),
    shape('#ff8332', 'M47 59Q56 31 74 26L68 61Z'),
    shape('#673e78', 'M20 48Q46 32 66 53L86 61Q80 86 52 85Q17 86 20 48Z'),
    facet(ivory, 'M24 67L44 72L41 57L66 64L74 75Q63 87 41 82Z'),
    shape('#25ae9a', 'M45 59L70 53L86 62Q73 80 51 72Z'),
    facet('#164a6c', 'M54 63L84 61L72 70L57 70Z'),
    line('M55 67L77 65', 2.5, '#cbfff5'),
    shape('#ff8b21', 'M60 58Q66 33 89 26Q82 44 82 61L63 64Z'),
    facet('#ffd04e', 'M64 56L84 32L75 54L78 46L78 57Z'),
    line('M65 60L78 59', 2.3, '#b34132'),
    shape('#23a88c', 'M12 40C9 21 23 10 41 14L57 10L51 20L65 21L52 29L60 37L48 36L44 49L24 56Z'),
    facet('#aa3c42', 'M15 32Q21 13 40 16L52 14L41 22L29 23Z'),
    shape('#e96427', 'M20 42L44 32L59 41L51 43L58 51L51 50L54 64L42 58L43 65Q23 59 20 42Z'),
    line('M32 43L44 56M38 40L49 48', 2.8, '#ffbc41'),
    facet(ivory, 'M12 39Q16 24 37 22L54 24L34 31L28 42L19 49Z'),
    eye(24, 35, 8.4, '#ffb744'),
    shape('#ff5950', 'M14 37L23 45Q15 54 3 48L4 44Z'),
    line('M7 46L14 45', 2, '#ffda87'),
  ),

  // 川金丝猴 · 蓝面仰鼻，尾尖卷成如意
  goldenmonkey: sprite(
    shape('#ffa426', 'M57 68Q88 75 86 43C84 30 73 35 78 43C83 51 69 52 66 42C59 18 95 14 97 44Q99 84 60 83Z'),
    facet('#e07123', 'M71 78Q96 69 94 39Q102 74 71 78M68 34Q70 45 77 44Q70 52 68 34'),
    shape('#ce6521', 'M38 48L12 60Q3 62 7 70Q13 78 34 67L40 70L20 79Q15 92 33 88L57 74Z'),
    shape('#ffb321', 'M37 43L56 39Q76 47 74 65L78 62L74 76L82 83Q83 94 66 90L53 75Q35 79 30 62Z'),
    facet('#ffeb97', 'M31 57Q47 46 55 68L50 75Q35 77 31 57'),
    shape('#ffc92b', 'M61 50Q74 61 57 73L45 80Q40 90 30 85Q21 73 36 70L49 60'),
    facet('#96e1ec', 'M31 73L41 72L45 78Q34 90 29 79Z'),
    line('M30 77L36 76M34 82L39 79', 1.8),
    shape('#ffb52c', 'M12 30Q10 18 29 16L22 9L38 12L47 5L46 15L59 13L54 22Q68 21 67 34Q66 44 57 43L62 52L50 50L49 58Q31 66 13 52L5 53L9 43Q0 34 12 30Z'),
    oval('#ee802c', 57, 33, 6, 6.6),
    facet('#ffe885', 'M10 40Q15 16 37 23Q53 16 53 36L59 47L50 45L45 55L26 59L10 49Z'),
    shape('#8be1ef', 'M12 39Q11 24 27 30Q41 19 49 33Q53 40 45 45Q42 58 26 56Q13 56 12 39Z'),
    facet('#49b4cf', 'M13 38L28 40L47 33L42 45L31 46L20 51Z'),
    eye(18, 37, 5.8), eye(37, 36, 8),
    facet('#c7f5f2', 'M16 48Q18 39 26 42Q36 41 39 49Q30 60 16 48'),
    oval(ink, 22, 45, 1.6, 2), oval(ink, 27, 44, 1.7, 2),
    line('M23 51Q30 54 35 48', 2.1),
  ),

  // 大鲵 · 扁平阔首、侧褶和摊开的趾爪
  salamander: sprite(
    shape('#568574', 'M44 49C61 31 94 47 85 27Q81 18 63 19Q85 2 95 24Q105 52 79 62L65 67L39 68Z'),
    facet('#2f6264', 'M47 56Q99 56 91 21Q105 52 73 62L53 65Z'),
    line('M77 17Q99 27 83 43', 3, '#b8d674'),
    shape('#83a757', 'M40 47Q30 35 39 29L31 24L42 24L43 17L49 25L56 21L52 31L46 33L56 45M60 56L78 68L85 63L86 71L95 72L87 77L91 84L78 79L57 70Z'),
    shape('#8bae58', 'M24 48Q48 28 73 43Q87 52 76 66L80 70L69 69L66 75L57 71Q46 82 27 75Z'),
    facet('#446c52', 'M40 72L49 51L61 61L69 54L69 61L79 56L74 65L66 68L57 68Z'),
    line('M46 49L57 53L63 48L70 51L76 47', 3.3, '#cee880'),
    shape('#8db35c', 'M6 56Q8 35 27 35Q47 31 54 49L58 65Q53 77 31 78Q-2 79 6 56Z'),
    facet('#f7d57e', 'M6 62Q22 74 49 60L55 57L54 67Q44 77 24 76Q8 75 6 62'),
    line('M6 61Q19 72 47 60M43 60L48 58', 2.8),
    facet('#bada6e', 'M9 54Q12 37 33 37L25 42L31 43L18 55Z'),
    oval('#436f58', 22, 46, 3.4, 2.6), oval('#436f58', 31, 42, 2.4),
    eye(11, 51, 5.8), eye(40, 51, 8.7, '#ffb839'),
    oval(ink, 17, 58, 1.4), oval(ink, 24, 58, 1.4),
    shape('#78a75c', 'M59 61Q72 70 59 79L65 87L55 84L51 92L47 84L38 87L42 77L51 74L52 69'),
    facet('#bcd865', 'M55 67L62 70L55 76L46 79Z'),
  ),

  // 长江江豚 · 无背鳍、圆额头和天生的微笑
  porpoise: sprite(
    shape('#567aa7', 'M28 58L17 81Q32 84 45 66Z'),
    shape('#81b8d7', 'M6 52C3 24 31 8 56 21C79 32 71 61 85 67Q85 54 97 50Q98 69 90 76Q90 88 73 94Q72 82 78 77C63 76 60 62 49 63C32 84 3 75 3 59Z'),
    facet('#527da9', 'M43 19Q68 23 73 50Q78 67 86 70L94 58L88 76L77 90L82 75Q70 73 59 58L46 54Q72 45 43 19Z'),
    facet('#ebfaf8', 'M5 60Q18 70 33 59Q50 46 65 61L77 74Q62 68 51 61Q29 82 8 67Z'),
    facet('#bce8f5', 'M9 44Q17 16 45 21Q24 23 18 40Z'),
    oval('#efffff', 24, 28, 5, 2.4),
    shape('#78a9cd', 'M47 52Q61 57 59 80Q46 75 39 62'),
    facet('#4e7ba4', 'M42 62L53 65L57 77Z'),
    eye(25, 47, 10, '#3be5cf'),
    oval('#ff9d9b', 37, 55, 5.4, 2.8),
    line('M5 58Q16 68 29 59', 3),
    line('M26 59L30 58', 2),
  ),

  // 小龙虾 · 一高一低的钳子、分节尾甲
  crayfish: sprite(
    line('M43 60Q29 48 16 16M45 55Q27 14 65 7', 3),
    shape('#d53b39', 'M42 50L21 43Q5 43 4 19L15 28L21 12Q36 24 30 35L47 40Z'),
    facet('#ff8945', 'M8 25L16 32L24 19L25 30L17 37Z'),
    shape('#f44e36', 'M52 44L71 40L81 44L86 39L90 46L89 53L96 64L83 72L73 65L52 68Z'),
    shape('#ff6a38', 'M76 45Q69 24 84 15L87 26L95 21Q100 40 83 48Z'),
    facet('#a92c43', 'M55 57L85 49L92 62L82 69L71 62L56 66Z'),
    line('M69 43Q76 52 70 61M80 46L85 55L79 65M26 62L15 77L19 83M36 67L29 81L33 88M69 64L76 78L70 84', 3.3),
    shape('#ff643a', 'M13 57L24 46Q27 31 51 32Q71 34 70 52L66 63Q53 75 29 68Z'),
    facet('#d23238', 'M17 57L36 60L55 53L51 60L68 49L64 62Q44 75 17 57'),
    facet('#ffbb54', 'M31 42L41 35L58 37L42 41L38 49Z'),
    eye(25, 45, 7.2, ivory), eye(48, 44, 9.6, ivory),
    line('M20 56L31 59L38 56', 2.6),
    shape('#ff4c31', 'M62 56Q78 59 67 78Q60 93 39 92L48 80Q30 81 23 69Q34 59 51 68Z'),
    facet('#c02639', 'M30 70L53 74L60 65L69 61Q73 81 44 90L53 78Z'),
    line('M33 68L46 70M57 81L62 76', 3, '#ffbc59'),
  ),

  // 虾米 · 透明感的桃粉色弯月身、小扇尾
  shrimp: sprite(
    line('M24 41Q30 14 7 9M29 41Q33 7 64 9', 3),
    shape('#ff8869', 'M58 73Q57 95 33 92L36 82L22 76Q37 62 51 68Z'),
    facet('#ffcb85', 'M29 76L45 72L38 78L52 75L39 87L40 80Z'),
    shape('#ff9977', 'M6 48L16 46C28 18 74 15 88 36Q105 62 80 79Q65 88 49 78L53 68Q76 64 63 55Q38 71 18 59Z'),
    facet('#f0655f', 'M15 52Q46 61 63 46Q88 59 60 73L52 76Q78 89 89 64Q80 74 70 73C91 54 70 45 65 40Q44 57 15 52'),
    facet('#ffe1aa', 'M21 42Q32 23 65 26L53 30L59 33L36 38L26 50Z'),
    line('M54 27Q66 37 61 54M74 29Q86 40 72 52M92 47L78 53M91 66L78 62M75 80L70 70M27 63L21 69M41 61L35 68', 2.8),
    eye(37, 43, 11, '#75efe4'),
    line('M15 53Q23 60 29 54', 2.4),
    oval('#e24a53', 51, 52, 4.7, 2.5),
  ),
  serow: deer(true),
  musk: deer(false),
  stork: bird(false),
  eagle: bird(true),
  whitebear: bear(false),
  yeren: bear(true),
  sturgeon: sprite(
    shape('#518399', 'M40 42L59 19L65 41L76 44L96 24L89 46L95 67L77 55L69 58L74 71L55 61L41 64L30 83L26 64L4 61L18 44Z'),
    facet('#c1e6d6', 'M9 59L32 55L73 52L58 60L32 63Z'),
    shape('#5ab8bc', 'M37 56L61 71L48 56Z'),
    ...[32, 42, 52, 62].map((x) => shape(gold, `M${x} 43l4 -5l4 5l-4 5Z`)),
    eye(24, 49, 7, gold), line('M15 61L11 72M22 62L18 74'),
  ),
  jiutouniao: sprite(
    shape('#ad3655', 'M41 54L8 45L22 66L6 65L33 81L19 87L51 94L80 85L68 78L95 62L80 64L94 43L62 52Z'),
    facet('#ffa338', 'M22 57L49 80L80 55L66 75L50 89L29 72Z'),
    ...Array.from({ length: 9 }, (_, i) => {
      const a = (i - 4) * .34;
      const x = 50 + Math.sin(a) * 42;
      const y = 58 - Math.cos(a) * 46;
      return line(`M50 67Q${x} 56 ${x} ${y}`, 8) +
        line(`M50 67Q${x} 56 ${x} ${y}`, 4, '#db4654') +
        shape('#f35344', `M${x - 7} ${y}l5 -7l8 1l1 11l-10 1Z`) +
        oval(gold, x - 2, y, 3);
    }),
    shape('#ff6c2e', 'M33 65L48 47L66 61L51 78Z'),
    eye(48, 62, 8),
  ),
};

animals.monkeyking = `<g transform="translate(2 12) scale(.91)">${animals.goldenmonkey}</g>` +
  `<g transform="translate(3 8) scale(.6)">${crown}</g>` +
  sprite(line('M10 35L20 92', 7), line('M10 35L20 92', 4, gold));
animals.crayfishking = animals.crayfish + `<g transform="translate(5 1) scale(.85)">${crown}</g>` +
  sprite(shape(gold, 'M48 67L60 76L48 85L36 76Z'), oval('#f04436', 48, 76, 5));
