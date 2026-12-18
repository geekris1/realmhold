const plate = (shape: string, color = '#ffc34b') =>
  `<g stroke="#183b48" stroke-width="5" fill="${color}" stroke-linejoin="round" stroke-linecap="round">${shape}</g>`;
const jewel = 'M50 6 63 34 94 39 72 60 77 91 50 76 23 91 28 60 6 39 37 34Z';
const sparkle = '<path fill="#fffad2" stroke="none" d="M28 4Q30 21 45 23Q30 25 28 42Q25 25 11 23Q26 21 28 4"/>';
const sword = plate(`<path fill="#a6dbda" d="M31 57 70 11 93 6 89 30 43 69Z"/>
  <path fill="#fff" stroke="none" d="M34 58 71 14 88 11 39 63"/>
  <path d="M6 83 32 56 44 68 16 94H6Z" fill="#d95b36"/>
  <path d="M14 51 24 43 57 76 49 86Z"/><circle cx="36" cy="64" r="7" fill="#46cfbc"/>`);

export const icons: Record<string, string> = {
  stamina: plate(`<path d="M48 6H82L62 39H87L31 95L41 57H14Z"/>
    <path d="M51 11H71L48 44H26Z" stroke="none" fill="#fff3a0"/>
    <path d="M42 76L59 46H73Z" stroke="none" fill="#e58b23"/>`),
  coin: plate(`<circle cx="50" cy="53" r="42" fill="#c97622"/><circle cx="50" cy="46" r="40"/>
    <circle cx="50" cy="46" r="29" stroke="#da8021" stroke-width="6"/><path d="M50 29 67 46 50 63 33 46Z" fill="#ac5215" stroke="#ffdf6c"/>${sparkle}`),
  gem: plate(`<path d="M6 37 25 12H75L94 37 50 91Z"/>
    <path fill="#b3fffa" stroke="none" d="M10 37 27 15H73L90 37Z"/>
    <path fill="#137ac4" stroke="none" d="M10 37H90L50 87Z"/>
    <path fill="#53e3fd" stroke="none" d="M31 37 50 14 69 37 50 87Z"/>${sparkle}`, '#25bde2'),
  star: plate(`<path d="${jewel}"/><path stroke="none" fill="#ffec92" d="M50 13V51L14 41 39 37Z"/><path stroke="none" fill="#ed8b22" d="M50 51 86 40 69 59 74 85Z"/>`),
  heart: plate(`<path d="M50 91C-25 39 14-15 50 23C86-15 125 39 50 91Z"/>
    <path stroke="#ffaf82" fill="none" stroke-width="8" d="M21 40Q20 24 34 26"/>`, '#fa5545'),
  wave: plate(`<path d="M5 78C43 67 24 13 67 13Q95 13 95 43C68 18 51 76 92 68Q67 97 5 78Z"/>
    <path fill="#dbfffc" d="M41 36Q49 10 71 13Q96 17 95 43Q74 29 67 50Q54 49 58 35L50 41Z"/>`, '#42b5d8'),
  mana: plate(`<path d="M50 6C46 21 16 41 16 60A34 34 0 1 0 84 60C84 40 57 21 50 6Z"/>
    <path d="M30 60Q30 74 45 78" fill="none" stroke="#bdfcff" stroke-width="8"/>`, '#38bced'),
  play: plate('<path d="M25 11Q21 10 21 17V83Q21 90 28 87L87 52Q91 49 86 46Z"/>', '#fff5be'),
  pause: plate('<rect x="17" y="12" width="24" height="76" rx="7"/><rect x="59" y="12" width="24" height="76" rx="7"/>', '#fff5be'),
  close: plate('<path d="M10 24 24 10 50 36 76 10 90 24 64 50 90 76 76 90 50 64 24 90 10 76 36 50Z"/>', '#fff4d3'),
  back: plate('<path d="M45 10 5 50 45 90V67H91V33H45Z"/>', '#ffefb1'),
  lock: plate(`<path fill="none" stroke-width="18" d="M27 48V33A23 23 0 0 1 73 33V48"/>
    <path fill="none" stroke="#cce1d9" stroke-width="9" d="M27 48V33A23 23 0 0 1 73 33V48"/>
    <rect x="14" y="40" width="72" height="51" rx="12"/><path fill="#183b48" d="M47 74 48 66A6 6 0 1 1 52 66L53 74Z"/>`, '#98b6b7'),
  check: plate('<path d="M8 52 22 38 40 55 78 14 94 29 40 86Z"/>', '#fff6cc'),
  sword,
  shield: plate(`<path d="M50 5 89 20Q91 72 50 95Q9 72 11 20Z"/><path d="M50 18 77 28Q76 63 50 81Q24 63 23 28Z" fill="#2a9689"/>
    <path d="M50 30 63 47 50 65 37 47Z" stroke="none"/>`),
  upgrade: plate('<path d="M10 49 50 8 90 49H67V75H33V49Z"/><path d="M33 89H67" stroke-width="10"/>'),
  sell: plate(`<path d="M49 8Q29 4 24 11L40 35Q-28 94 50 94T60 35L76 11Q68 5 49 8Z"/><path d="M34 33H66" stroke-width="9"/><path d="M50 47 65 62 50 77 35 62Z" fill="#e38a21"/>`),
  target: plate('<circle cx="46" cy="54" r="38" fill="#fff9e6"/><circle cx="46" cy="54" r="23" fill="#ee6849"/><path d="M46 54 85 15M68 32V16L80 5 82 18 96 21 84 33Z"/>'),
  flag: plate(`<path d="M18 14V92" stroke-width="9"/><path d="M19 15C42 0 66 30 94 14L76 40 91 61C65 77 44 46 19 61Z" fill="#f04d33"/><path d="M42 23 55 36 42 49 29 36Z" stroke="none"/><circle cx="18" cy="12" r="8"/>`),
  hammer: plate(`<path d="M9 78 53 33 68 48 24 93Q12 96 9 78Z" fill="#ba6029"/>
    <path d="M15 20Q44 0 60 13L92 45 70 67 45 42 48 28Q37 19 15 20Z" fill="#87b5bd"/>
    <path d="M57 57 82 32 95 45 70 70Z" fill="#fff5c6"/><path d="M37 42 50 29 66 45 53 58Z"/>${sparkle}`),
  book: plate(`<path d="M5 20Q32 13 50 28Q68 13 95 20V86Q68 79 50 91Q32 79 5 86Z" fill="#bf4532"/>
    <path d="M10 13Q33 9 50 24Q67 9 90 13V75Q68 71 50 83Q32 71 10 75Z" fill="#fff0b5"/>
    <path d="M50 24V83M62 35 79 31M62 48 79 44M62 61 79 57" fill="none" stroke="#93502c" stroke-width="4"/>
    <path d="M16 60 25 31 30 46 36 39 44 64Z" fill="#47ae91" stroke="none"/><path d="M71 12V38L80 31 86 36V12Z" fill="#e74d31" stroke-width="3"/>`),
  trophy: plate(`<path d="M27 23H6Q6 53 33 55M73 23H94Q94 53 67 55" fill="none" stroke-width="10"/>
    <path d="M27 23H6Q6 53 33 55M73 23H94Q94 53 67 55" fill="none" stroke="#ffca4a"/>
    <path d="M41 52H59V77L73 84H27L41 77Z"/><path d="M21 13H79Q79 64 50 64T21 13Z"/>
    <path d="M19 12H81" stroke-width="10"/><path d="M19 12H81" stroke="#ffed8b"/>
    <path d="${jewel}" transform="translate(33 20) scale(.34)" fill="#fff0a4" stroke="#d37520"/>
    <rect x="23" y="79" width="54" height="14" rx="4" fill="#b9602e"/>${sparkle}`),
  map: plate(`<path d="M5 24 34 9 65 23 94 9V76L65 91 34 77 5 91Z" fill="#fff1bc"/>
    <path d="M34 10V77L65 91V23Z" fill="#86c482"/><path d="M16 69Q31 29 64 55" fill="none" stroke="#b53825" stroke-dasharray="4 9"/>
    <path d="M70 60Q34 15 70 9Q106 15 70 60Z" fill="#f76a3e"/><circle cx="70" cy="28" r="7" fill="#fff"/>`),
  home: plate('<path d="M19 40H81V88H19Z" fill="#ffe8a4"/><path d="M38 88V60H62V88" fill="#974430"/><path d="M5 43Q21 40 50 8Q79 40 95 43L88 51H12Z" fill="#ee6645"/>'),
  mountains: plate('<path d="M3 81 42 10 64 50 78 29 97 81Z" fill="#59b893"/><path d="M29 34 42 10 57 37 44 32 38 41Z" fill="#fff"/><path d="M45 80 64 50" fill="none"/>'),
};
