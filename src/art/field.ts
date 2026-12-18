// All motifs share a 100 × 100 artboard. Only silhouettes and major folds get ink.
const ink = '#183b48';
const ivory = '#fff6d8';
const gold = '#ffca52';
const red = '#eb5946';
const leaf = '#54bc72';
const jade = '#228c74';
const lime = '#b5e76c';

function path(d: string, fill: string, weight = 0, stroke = ink) {
  return `<path d="${d}" fill="${fill}" stroke="${weight ? stroke : 'none'}" stroke-width="${weight}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const line = (d: string, weight: number, color = ink) => path(d, 'none', weight, color);
const place = (art: string, transform: string) => `<g transform="${transform}">${art}</g>`;
const flip = (art: string) => place(art, 'translate(100 0) scale(-1 1)');

const thicket =
  path('M5 77Q1 51 26 51Q35 19 61 38Q79 32 82 54Q102 61 92 78Q76 93 53 83Q27 97 5 77Z', jade, 4) +
  path('M7 69Q8 51 28 54Q35 24 61 41Q79 35 80 58L69 66Q58 58 48 72Q28 63 21 76Z', leaf) +
  path('M13 60Q19 53 29 55Q36 28 56 41L40 50L33 62L23 60Z', lime) +
  line('M56 53l6 -4M71 72l7 -4M29 79l6 -3', 4, '#a6db64');

function tree(light: string, mid: string, dark: string) {
  return (
    path('M30 89Q45 80 39 60L27 48L48 54L70 40L60 61Q53 78 69 89L52 86L42 91Z', '#af6646', 4) +
    path('M43 83L46 62L53 58L49 79Z', '#f7b469') +
    path('M18 64C3 60 2 39 18 33Q15 13 37 15C51 -3 78 9 78 28C99 33 98 57 81 61Q71 75 55 66Q45 77 29 65Z', dark, 4) +
    path('M10 51Q5 40 21 34Q17 16 39 17C52 1 76 13 76 30Q91 32 90 45Q78 39 72 52Q56 46 49 59Q33 48 27 57Z', mid) +
    path('M14 40L24 34Q18 16 40 19Q54 4 68 18Q52 17 47 29Q31 23 29 38Z', light) +
    line('M57 37l6 -4M38 44l5 -3M70 59l6 -3', 5, light) +
    place(thicket, 'translate(55 54) scale(.43)') +
    place(thicket, 'translate(5 62) scale(.33)')
  );
}

const fir =
  path('M43 66H57L61 91H37Z', '#a96747', 4) +
  path('M50 6Q42 24 26 37L34 39Q27 53 15 58L26 61L8 76Q22 83 38 78L48 84L61 78Q75 83 93 76L74 60L85 58Q71 50 65 39L74 37Z', '#216b65', 4) +
  path('M50 10L30 36L39 37L21 57L31 59L14 75L39 72L48 77L57 68L79 74L63 54L72 55L57 34L64 35Z', '#36ac80') +
  path('M49 12L32 35L41 34L24 56L35 52L19 73L39 66L49 53L40 57L51 39L43 42Z', '#97de79') +
  line('M31 39L43 36M26 61L39 57M58 57L74 60M57 36L68 39', 3);

const stone =
  path('M7 71L22 36L52 19L78 29L95 65L83 82L28 87Z', '#557b82', 4) +
  path('M10 70L24 37L53 22L74 30L56 44L48 73L28 83Z', '#90b1aa') +
  path('M24 37L53 22L74 30L55 43L34 45Z', '#d4dfc7') +
  path('M12 69L24 39L34 45L29 62L47 72L28 83Z', '#b4cbb9') +
  path('M58 46L76 33L90 64L74 58L63 76Z', '#74979a') +
  line('M55 45L50 60M72 58L76 50M35 45L30 56', 3, '#406371');
const house =
  path('M15 42H85V84L63 91L15 85Z', ivory, 5) +
  path('M62 47L82 44V82L62 88Z', '#86b0b1') +
  path('M30 86V62H48V88Z', '#aa5a3e', 4) +
  line('M70 58v11M77 56v11M15 79l12 1M52 82l9 1', 4) +
  path('M4 49Q21 42 28 19L72 17Q79 35 96 42L79 50L63 34L56 54Q34 58 4 49Z', '#256074', 5) +
  path('M12 49L30 21L61 20L53 41Z', '#449591') +
  line('M24 16Q38 22 62 17L76 14', 5) +
  line('M13 48L53 51L63 30L80 47', 3, '#9ad9c0') +
  path('M17 53L26 54L28 65L22 71L15 65Z', red, 3);

const reed =
  line('M47 87Q52 45 46 25', 5) +
  path('M44 55Q28 47 32 33L40 36L36 22L43 25L45 8Q56 16 55 28L61 23Q63 34 57 39L63 36Q61 54 44 55Z', gold, 3.5) +
  line('M43 42L47 47L53 39M45 32L48 35L52 30', 3, '#c37532');
const pond =
  path('M4 74Q10 54 41 54Q85 49 96 70Q99 89 53 91Q7 94 4 74Z', '#4fc6d2', 3) +
  line('M13 73h14M60 82h15M34 84h7', 3, '#d5faff');
const shoot =
  path('M48 89Q18 80 9 43Q36 47 42 64Q37 36 54 14Q69 38 58 62Q73 39 93 42Q87 75 55 89Z', jade, 4) +
  path('M49 82L15 48L34 57L46 73L54 20L57 71L86 46Z', lime);
const star = path('M50 5Q55 43 92 50Q55 58 50 95Q42 57 8 50Q43 43 50 5Z', ivory, 7, '#ed9a2b');
const pillar =
  path('M8 87V63L14 55H27V88Z', '#63838e', 4) +
  path('M10 61H24V76H10Z', '#b5d4c7') +
  line('M12 67h6', 3);

export const field: Record<string, string> = {
  'field-tree': tree('#cce965', '#78ce5d', '#29956b'),
  'field-bloom': tree('#fff0d6', '#ffa3a3', '#da6077'),
  'field-fir': place(fir, 'translate(36 30) scale(.68)') + place(fir, 'translate(-3 0) scale(.96)'),
  'field-shrub': thicket,
  'field-grain':
    place(reed, 'rotate(-24 50 85)') + place(reed, 'rotate(27 50 85)') + reed +
    path('M50 92Q14 85 5 57Q23 56 41 72L32 53Q48 56 52 75Q72 54 93 55L74 76L91 73Q84 90 50 92Z', leaf, 4) +
    path('M13 61L46 84L34 69ZM56 85L84 60L71 65Z', lime),
  'field-village':
    place(house, 'translate(34 3) scale(.67)') + place(house, 'translate(0 23) scale(.76)') +
    place(thicket, 'translate(59 54) scale(.42)'),
  'field-street':
    path('M9 79V25H53V83Z', ivory, 4) +
    path('M5 26L21 9L51 13L64 29Z', '#ce6950', 4) +
    line('M19 36v8M29 36v8M39 37v8M19 54v8M29 54v8', 5, '#3d7681') +
    place(house, 'translate(20 16) scale(.83)') + place(thicket, 'translate(0 59) scale(.35)'),
  'field-peak':
    path('M4 77L22 32L35 27L44 38L55 12L67 8L80 35L95 76L76 87H28Z', '#427984', 4) +
    path('M9 75L24 34L35 30L42 40L26 79L18 76Z', '#7cb79b') +
    path('M30 78L57 14L66 11L58 50L62 57L52 84Z', '#91cbb3') +
    path('M58 14L66 11L77 36L65 31L55 42L49 36Z', ivory) +
    path('M58 82L68 48L80 55L91 75L76 83Z', '#599b8c') +
    line('M38 57L34 70M72 59L78 73', 3, '#bcdcb6') +
    place(thicket, 'translate(54 51) scale(.46)') + place(thicket, 'translate(4 54) scale(.43)'),
  'field-stone':
    place(stone, 'translate(18 1) scale(.84)') + place(stone, 'translate(0 45) scale(.52)') +
    place(shoot, 'translate(51 45) scale(.47)'),
  'field-fern':
    place(shoot, 'translate(0 0) scale(.93)') + place(thicket, 'translate(25 32) scale(.69)') +
    place(shoot, 'translate(2 44) scale(.53)'),
  'field-mushroom':
    place(thicket, 'translate(0 23) scale(.79)') +
    path('M37 48Q39 65 29 77Q47 92 61 76L54 46Z', ivory, 4) +
    path('M11 50C16 1 64 -7 80 43Q83 54 51 56Q9 61 11 50Z', red, 4) +
    path('M17 39Q33 3 58 17L41 19L27 36ZM16 49L77 42Q73 56 16 53Z', '#ff9b4e') +
    line('M37 30l-4 4M56 37h1', 10, ivory) +
    path('M69 69H81L85 86Q78 92 65 87Z', ivory, 4) +
    path('M56 71Q64 35 90 57L96 68Q85 78 56 71Z', '#ffa52c', 4) +
    line('M73 62h1', 7, ivory),
  'field-bamboo':
    path('M28 85L20 27L28 26L37 85ZM42 87L46 8H55L52 86ZM60 87L72 36L80 39L69 87Z', '#80c655', 3) +
    line('M22 51l8 -1M26 70l8 -1M46 32h8M44 58h8M68 54l8 2', 3) +
    path('M49 26Q31 2 11 14L37 25Q22 23 6 43Q28 44 49 26ZM52 51Q62 20 87 16L66 37Q87 29 95 47Q69 41 52 51ZM45 69Q18 45 5 58Q16 72 45 69Z', jade, 3) +
    place(thicket, 'translate(17 39) scale(.65)'),
  'field-lotus':
    pond + path('M45 72Q-7 75 14 51Q31 39 54 53L45 64L64 60Q75 72 45 72Z', leaf, 3) +
    path('M57 70Q22 69 21 33L39 43L38 23L49 31L57 10L69 31L80 21L76 43L93 34Q92 68 57 70Z', '#ff94a0', 4) +
    path('M56 65Q38 45 57 18Q75 48 56 65Z', '#ffdad2') +
    path('M56 65L29 42L48 49L57 61L68 49L86 42Z', '#df4d70') +
    line('M54 53h6', 8, gold),
  'field-boat':
    pond + path('M5 45Q55 63 95 40L82 67Q44 80 18 66Z', '#bd6740', 4) +
    path('M10 51Q53 66 89 47L84 55Q53 71 16 58Z', gold) +
    path('M30 50Q31 19 45 18H66Q78 19 79 49L55 55Z', '#e6ab57', 4) +
    path('M35 49Q42 6 52 51Z', ink) + line('M55 22Q62 29 63 49M66 23L72 46', 3, '#a06042') +
    line('M12 81L54 40', 5) + line('M12 81L54 40', 2, gold),

  // 墨煞涡门与守城关楼
  'field-entrance':
    path('M11 82L6 54L16 33L12 14L32 22L47 7L61 20L86 12L82 34L94 53L86 84L49 91Z', '#394867', 5) +
    path('M11 48L20 32L17 21L37 32ZM51 25L81 18L76 31L89 52L69 34Z', '#8c8ac1') +
    path('M18 60A32 32 0 1 1 82 60Q80 89 49 89Q19 87 18 60Z', '#482b6a', 4) +
    path('M23 65Q15 33 47 29Q75 27 76 54Q57 27 36 45Q26 53 39 74ZM32 77Q74 85 65 50L78 60Q69 93 32 77Z', '#ba89ed') +
    path('M33 49L49 55L45 63L37 61ZM69 49L54 55L57 63L65 61Z', '#ffba60') +
    path('M40 20L48 11L56 20L48 29Z', '#ff6e62', 3) + pillar + flip(pillar),
  'field-exit':
    path('M46 31V8Q60 1 73 10L90 7L81 16L88 23Q75 28 63 22Q55 18 46 23Z', red, 4) +
    path('M13 91L18 48H82L88 91H64V74A14 14 0 0 0 36 74V91Z', '#f5cf8c', 4) +
    path('M23 88V65H31V88ZM69 88V65H78V88Z', '#c75d3e') +
    path('M8 48Q25 46 33 27H66Q74 45 93 48L83 56H17Z', '#236980', 4) +
    path('M23 46L37 30H62L69 44Z', '#48a69d') +
    line('M31 26H69M14 49H86', 4, gold) + line('M17 57H84', 4) +
    path('M50 34L59 43L50 52L41 43Z', gold, 3) + pillar + flip(pillar),
  'field-noodles':
    line('M29 29C38 20 20 19 32 7M46 27C57 18 41 16 52 7', 5, ivory) +
    line('M55 49L83 7M65 51L95 15', 5) +
    path('M7 47Q46 14 93 47L86 57H14Z', gold, 4) +
    line('M20 43q7 -6 15 1t17 0t17 -2M36 35l7 3', 4, '#bd642b') +
    line('M29 43l2 -4M62 40l5 3', 6, jade) +
    path('M9 49H91Q88 73 65 83V90H36V83Q11 72 9 49Z', ivory, 5) +
    path('M15 58H84L77 68H24ZM39 83H62V88H39Z', '#4495ae') +
    path('M49 52L61 63L49 74L37 63Z', red, 3),

  'field-star': star,
  'field-crown':
    path('M18 82L5 24L32 41L50 10L68 41L95 24L82 82Z', gold, 8) +
    line('M22 67H78', 7, '#c97827') + path('M50 33L60 48L50 60L40 48Z', red),
  'field-stun':
    line('M22 37C-8 59 37 83 77 60C111 41 67 26 31 45', 17) +
    line('M22 37C-8 59 37 83 77 60C111 41 67 26 31 45', 7, gold) +
    place(star, 'translate(5 3) scale(.55)') + place(star, 'translate(45 41) scale(.55)'),
  'field-silence':
    path('M8 34H26L56 10V90L26 66H8Z', '#eedcff', 8) +
    line('M65 32L92 66M92 32L65 66', 15) + line('M65 32L92 66M92 32L65 66', 7, '#ff6456'),
  'field-weaken':
    path('M31 9H69V47H93L50 93L7 47H31Z', '#ff665d', 8) + line('M43 21V51', 6, ivory),
  'field-haste':
    path('M7 45L48 6L90 45H63L48 32L34 45ZM7 90L48 51L90 90H63L48 77L34 90Z', gold, 7),
  'field-auto':
    path('M11 53A39 39 0 0 1 75 20L87 8L92 47L52 43L65 31A25 25 0 0 0 25 53Z', gold, 6) +
    path('M89 54A39 39 0 0 1 25 80L13 92L8 56L48 57L35 69A25 25 0 0 0 75 54Z', gold, 6),
  'field-arrow':
    path('M5 28L27 30L37 44H65L56 26L96 50L56 74L65 56H37L27 70L5 72L19 50Z', gold, 6) +
    path('M37 46H70L64 35L89 50H37Z', ivory) + path('M10 34H25L36 50L25 66H10L22 50Z', red),
  'field-rock': place(stone, 'translate(-2 -8) scale(1.04)'),
  'field-ice':
    path('M5 49L37 14L95 50L37 86Z', '#58c6f3', 6) +
    path('M11 49L37 18L90 50Z', '#e5ffff') + path('M37 18L55 50L37 81L29 50Z', '#a5f2ff'),
  'field-crane':
    path('M37 54Q50 91 88 91L70 71L87 76L62 48Z', '#ffd074', 3) +
    line('M67 54L94 68M66 59L89 71', 3) +
    path('M3 47L18 39Q27 35 32 45Q43 54 62 43L83 60Q41 72 26 49Z', ivory, 3) +
    path('M3 47L20 41L19 48Z', '#f2a538') + line('M21 40l5 1', 4, red) +
    path('M39 52Q37 26 56 20L90 5L79 20L94 17L79 31L93 30L69 51Q55 63 39 52Z', '#ffefb1', 3) +
    path('M50 49L84 11L72 25L86 23L71 36L82 35L64 49L49 53Z', '#e39938') +
    line('M49 34L56 27', 4, ivory),
};
