// All art is original SVG drawn in code: the Ashen Vault hall (arched
// glowing windows, pillars, banners, candles, ember motes), detailed
// character portraits, and a painted art panel for every card.
// No images, no network — gradients, paths and patterns only.

const EMBERS = [
  [90, 120, 3], [210, 70, 2], [340, 150, 2.5], [470, 60, 2], [590, 130, 3],
  [700, 80, 2], [820, 160, 2.5], [940, 66, 2], [1060, 140, 3], [1180, 90, 2],
  [150, 230, 2], [420, 240, 2], [760, 250, 2], [1010, 235, 2.5], [1230, 210, 2],
  [280, 300, 1.8], [640, 310, 1.8], [900, 320, 1.8], [540, 200, 1.6], [1120, 290, 1.6],
];
function embers(color = '#ffb35c') {
  return EMBERS.map(([x, y, r], i) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${0.35 + (i % 5) * 0.13}"/>`).join('');
}
function archWindow(x, glow, glass) {
  return `<g>
    <path d="M${x} 250 V120 Q${x} 52 ${x + 55} 40 Q${x + 110} 52 ${x + 110} 120 V250Z" fill="${glass}"/>
    <path d="M${x} 250 V120 Q${x} 52 ${x + 55} 40 Q${x + 110} 52 ${x + 110} 120 V250Z" fill="url(#winGlow)"/>
    <path d="M${x + 55} 44 V250 M${x + 4} 130 H${x + 106} M${x + 4} 190 H${x + 106}" stroke="#1c0f06" stroke-width="5"/>
    <path d="M${x - 8} 256 V118 Q${x - 8} 40 ${x + 55} 30 Q${x + 118} 40 ${x + 118} 118 V256" fill="none" stroke="#5a3a1c" stroke-width="7"/>
    <ellipse cx="${x + 55}" cy="262" rx="86" ry="12" fill="${glow}" opacity=".16"/>
  </g>`;
}
function pillar(x, dark) {
  return `<g>
    <rect x="${x}" y="26" width="46" height="300" fill="${dark}"/>
    <rect x="${x + 6}" y="26" width="7" height="300" fill="#ffffff" opacity=".07"/>
    <rect x="${x + 33}" y="26" width="5" height="300" fill="#000" opacity=".35"/>
    <rect x="${x - 7}" y="14" width="60" height="20" rx="4" fill="#4a2c14"/>
    <rect x="${x - 7}" y="318" width="60" height="20" rx="4" fill="#4a2c14"/>
    <path d="M${x + 12} 60 v240 M${x + 23} 60 v240 M${x + 34} 60 v240" stroke="#000" stroke-width="2" opacity=".28"/>
  </g>`;
}
function banner(x, cloth, emblem) {
  return `<g>
    <rect x="${x - 4}" y="0" width="64" height="7" fill="#3a2410"/>
    <path d="M${x} 7 h56 v118 l-28 -20 l-28 20Z" fill="${cloth}"/>
    <path d="M${x} 7 h56 v118 l-28 -20 l-28 20Z" fill="none" stroke="#d9a441" stroke-width="2.5"/>
    <g transform="translate(${x + 28} 58)" stroke="#f3d489" fill="none" stroke-width="3">${emblem}</g>
  </g>`;
}
const SCALES = '<path d="M0 -26 V20 M-20 -14 H20 M-20 -14 l-8 16 h16Z M20 -14 l-8 16 h16Z M-12 26 H12"/>';
const FLAME_EMBLEM = '<path d="M0 -28 C14 -8 16 6 8 18 C3 25 -3 25 -8 18 C-16 6 -13 -9 0 -28Z" fill="#f3d489" stroke="none"/>';
function candles(x, y, s = 1) {
  const one = (dx, h) => `<g transform="translate(${x + dx} ${y}) scale(${s})">
    <rect x="-7" y="${-h}" width="14" height="${h}" rx="3" fill="#e8dcc0"/>
    <path d="M-7 ${-h + 10} q3 8 7 8 q4 0 7 -8 v-10 h-14Z" fill="#d8c9a3"/>
    <ellipse cx="0" cy="${-h - 9}" rx="5" ry="10" fill="#ffb35c"/>
    <ellipse cx="0" cy="${-h - 7}" rx="2.4" ry="5.5" fill="#fff3c4"/>
    <ellipse cx="0" cy="${-h - 9}" rx="17" ry="20" fill="#f59e0b" opacity=".18"/></g>`;
  return `<ellipse cx="${x + 22}" cy="${y + 4}" rx="52" ry="8" fill="#000" opacity=".45"/>`
    + one(0, 44) + one(24, 62) + one(46, 36);
}
function lantern(x, y) {
  return `<g><path d="M${x} 0 V${y}" stroke="#2a1a0c" stroke-width="3"/>
    <rect x="${x - 15}" y="${y}" width="30" height="40" rx="7" fill="#2b1a0e" stroke="#8a5a2b" stroke-width="2.5"/>
    <ellipse cx="${x}" cy="${y + 20}" rx="8" ry="13" fill="#ffb35c"/>
    <ellipse cx="${x}" cy="${y + 20}" rx="3.5" ry="7" fill="#fff3c4"/>
    <ellipse cx="${x}" cy="${y + 20}" rx="34" ry="40" fill="#f59e0b" opacity=".14"/></g>`;
}

// Layered vault-hall backdrop. variant: combat | boss | shop | rest |
// treasure | title | reward | summary. Map has its own parchment scene.
export function sceneSvg(variant = 'combat') {
  const boss = variant === 'boss';
  const shop = variant === 'shop';
  const wall = boss ? ['#2a1030', '#170a20', '#0d0514'] : shop ? ['#3a2110', '#271507', '#170c04']
    : ['#38200f', '#241307', '#150a04'];
  const glass = boss ? '#2a0a54' : '#7c3f10';
  const glow = boss ? '#c084fc' : '#f59e0b';
  const cloth = boss ? '#4a044e' : '#6d1f12';
  const shelves = shop ? `<g opacity=".92">
      ${[0, 1, 2].map((r) => `<g><rect x="330" y="${86 + r * 74}" width="620" height="10" fill="#4a2c14"/>
        ${Array.from({ length: 9 }, (_, i) => {
          const bx = 352 + i * 68 + (r % 2) * 18;
          const cols = ['#7c2d12', '#14532d', '#1e3a5f', '#581c87', '#713f12', '#7f1d1d'];
          return `<rect x="${bx}" y="${52 + r * 74}" width="17" height="34" rx="2" fill="${cols[(i + r * 3) % 6]}"/>
            <rect x="${bx}" y="${60 + r * 74}" width="17" height="4" fill="#d9a441" opacity=".8"/>`;
        }).join('')}</g>`).join('')}
      <g fill="#d9a441"><circle cx="1010" cy="70" r="15"/><circle cx="1042" cy="78" r="11"/><circle cx="990" cy="84" r="9"/></g>
    </g>` : '';
  const chains = boss ? `<g stroke="#574b66" stroke-width="4" fill="none" opacity=".8">
      <path d="M180 0 Q260 90 210 190"/><path d="M1100 0 Q1020 90 1070 190"/>
      <path d="M640 0 V70"/></g>
    <circle cx="640" cy="96" r="27" fill="none" stroke="#a855f7" stroke-width="5"/>
    <text x="640" y="108" text-anchor="middle" font-size="30" fill="#e9d5ff" font-family="Georgia">§</text>` : '';
  return `<svg class="scene-svg" viewBox="0 0 1280 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${wall[0]}"/><stop offset=".55" stop-color="${wall[1]}"/>
      <stop offset="1" stop-color="${wall[2]}"/></linearGradient>
    <radialGradient id="winGlow" cx=".5" cy=".38" r=".75">
      <stop offset="0" stop-color="${glow}" stop-opacity=".95"/>
      <stop offset=".55" stop-color="${glow}" stop-opacity=".38"/>
      <stop offset="1" stop-color="${glow}" stop-opacity=".05"/></radialGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e1a0c"/><stop offset="1" stop-color="#0d0603"/></linearGradient>
    <radialGradient id="vig" cx=".5" cy=".42" r=".85">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
    <pattern id="bricks" width="92" height="34" patternUnits="userSpaceOnUse">
      <path d="M0 0 H92 M0 17 H92 M23 0 V17 M69 17 V34" stroke="#000" stroke-width="2" opacity=".22"/>
    </pattern>
  </defs>
  <rect width="1280" height="480" fill="url(#wall)"/>
  <rect width="1280" height="340" fill="url(#bricks)"/>
  ${archWindow(150, glow, glass)}${archWindow(585, glow, glass)}${archWindow(1020, glow, glass)}
  ${shelves}${chains}
  ${banner(452, cloth, SCALES)}${banner(772, cloth, FLAME_EMBLEM)}
  ${pillar(38, '#2c1a0d')}${pillar(1196, '#2c1a0d')}${pillar(330, '#241407')}${pillar(904, '#241407')}
  ${lantern(300, 64)}${lantern(980, 64)}${boss ? '' : lantern(640, 40)}
  <path d="M0 338 H1280 V480 H0Z" fill="url(#floor)"/>
  <g stroke="#5a3a1c" stroke-width="2" opacity=".55">
    <path d="M0 372 H1280 M0 414 H1280 M0 462 H1280"/>
    <path d="M140 338 L40 480 M400 338 L350 480 M640 338 V480 M880 338 L930 480 M1140 338 L1240 480"/>
  </g>
  <path d="M330 352 H950 L1010 452 H270Z" fill="${boss ? '#3b0764' : '#5b1a10'}" opacity=".72"/>
  <path d="M352 362 H928 L978 442 H302Z" fill="none" stroke="#d9a441" stroke-width="2.5" opacity=".65"/>
  ${candles(96, 352)}${candles(1128, 352)}${candles(560, 344, 0.72)}
  ${embers(boss ? '#e9d5ff' : '#ffb35c')}
  <rect width="1280" height="480" fill="url(#vig)"/>
</svg>`;
}

// Parchment road-map backdrop: contours, peaks, pines, compass, vault.
export function mapSceneSvg() {
  const peaks = [[70, 330], [210, 356], [1050, 350], [1180, 322]].map(([x, y]) =>
    `<path d="M${x - 66} ${y} L${x} ${y - 92} L${x + 66} ${y}Z" fill="#8a6a3e" opacity=".5"/>
     <path d="M${x - 18} ${y - 66} L${x} ${y - 92} L${x + 18} ${y - 66} L${x + 6} ${y - 56} L${x - 6} ${y - 62}Z" fill="#f3e2c7" opacity=".75"/>`).join('');
  const pines = [[130, 150], [180, 190], [1090, 160], [1145, 205], [90, 215], [1200, 140]].map(([x, y]) =>
    `<g fill="#4c5a2e" opacity=".8"><path d="M${x} ${y - 42} L${x + 17} ${y} H${x - 17}Z"/>
     <path d="M${x} ${y - 58} L${x + 13} ${y - 24} H${x - 13}Z"/><rect x="${x - 3}" y="${y}" width="6" height="12" fill="#5a3a1c"/></g>`).join('');
  const contours = [0, 1, 2, 3, 4].map((i) =>
    `<path d="M-20 ${120 + i * 62} C 260 ${70 + i * 62}, 520 ${170 + i * 62}, 820 ${105 + i * 62} S 1220 ${150 + i * 62}, 1310 ${110 + i * 62}"
      fill="none" stroke="#a37c46" stroke-width="1.6" opacity=".4"/>`).join('');
  return `<svg class="scene-svg" viewBox="0 0 1280 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <radialGradient id="parch" cx=".5" cy=".4" r=".95">
      <stop offset="0" stop-color="#e9d3a3"/><stop offset=".6" stop-color="#d9ba7f"/>
      <stop offset="1" stop-color="#a97e47"/></radialGradient>
    <radialGradient id="vig2" cx=".5" cy=".45" r=".85">
      <stop offset=".6" stop-color="#3a2410" stop-opacity="0"/>
      <stop offset="1" stop-color="#3a2410" stop-opacity=".55"/></radialGradient>
  </defs>
  <rect width="1280" height="480" fill="url(#parch)"/>
  ${contours}${peaks}${pines}
  <g transform="translate(1186 92)" opacity=".85">
    <circle r="40" fill="none" stroke="#6b4a2a" stroke-width="2.5"/>
    <path d="M0 -40 L9 0 L0 40 L-9 0Z M-40 0 L0 -9 L40 0 L0 9Z" fill="#6b4a2a"/>
    <text y="-48" text-anchor="middle" font-size="19" font-weight="bold" fill="#4a2c14" font-family="Georgia">N</text>
  </g>
  <g opacity=".8"><path d="M40 430 q60 -26 120 0 q60 26 120 0" fill="none" stroke="#5b7d8a" stroke-width="5"/>
    <path d="M980 442 q60 -26 120 0 q60 26 120 0" fill="none" stroke="#5b7d8a" stroke-width="5"/></g>
  ${embers('#8a5a2b')}
  <rect width="1280" height="480" fill="url(#vig2)"/>
</svg>`;
}

// Detailed character portraits (viewBox 0 0 200 210): layered cloak,
// face, props and signature silhouettes — never a plain shape.
const SHADOW = '<ellipse cx="100" cy="200" rx="62" ry="10" fill="#000" opacity=".5"/>';
const CHARACTERS = {
  hero: `${SHADOW}
    <path d="M100 14 C128 24 140 52 136 88 L152 196 L48 196 L64 88 C60 52 72 24 100 14Z" fill="#7c3f16"/>
    <path d="M100 14 C128 24 140 52 136 88 L152 196 L104 196 L108 60Z" fill="#5f2d0e"/>
    <path d="M64 88 L48 196 L78 196 L80 96Z" fill="#93501d"/>
    <path d="M100 22 C120 30 128 50 124 74 C116 92 84 92 76 74 C72 50 80 30 100 22Z" fill="#2b1708"/>
    <circle cx="100" cy="58" r="21" fill="#e8b98a"/>
    <path d="M79 54 Q100 34 121 54 L121 44 Q100 26 79 44Z" fill="#3a2410"/>
    <circle cx="92" cy="58" r="3" fill="#2b1708"/><circle cx="108" cy="58" r="3" fill="#2b1708"/>
    <path d="M93 70 Q100 74 107 70" stroke="#8a5a2b" stroke-width="2.5" fill="none"/>
    <path d="M76 82 Q100 96 124 82 L128 98 Q100 112 72 98Z" fill="#b45309"/>
    <path d="M72 98 Q100 112 128 98 L124 112 Q100 124 76 112Z" fill="#92400e"/>
    <rect x="70" y="146" width="60" height="11" rx="4" fill="#3a2410"/>
    <rect x="93" y="145" width="14" height="13" rx="2" fill="#d9a441"/>
    <rect x="76" y="158" width="17" height="20" rx="4" fill="#5f2d0e" stroke="#d9a441"/>
    <circle cx="116" cy="168" r="8" fill="#d9a441"/><text x="116" y="173" text-anchor="middle" font-size="11" fill="#451a03" font-weight="bold">§</text>
    <g transform="rotate(-8 52 128)"><rect x="26" y="104" width="52" height="48" rx="5" fill="#6d1f12" stroke="#d9a441" stroke-width="2.5"/>
      <path d="M52 104 V152" stroke="#d9a441" stroke-width="2"/>
      <path d="M33 116 H46 M33 126 H46 M33 136 H44 M58 116 H71 M58 126 H71 M58 136 H69" stroke="#f3e2c7" stroke-width="2.5"/>
      <circle cx="52" cy="128" r="8" fill="#f59e0b"/><path d="M52 122 c4 4 4 8 0 11 c-4 -3 -4 -7 0 -11Z" fill="#7c2d12"/></g>
    <path d="M138 108 L172 66 L180 60 L152 116Z" fill="#f3e2c7"/>
    <path d="M172 66 L186 44 L178 74Z" fill="#fff7ed"/>
    <path d="M140 112 L152 122 L144 132 L132 120Z" fill="#e8b98a"/>
    <path d="M58 188 H142 M66 120 L58 188 M134 120 L142 188" stroke="#d9a441" stroke-width="3" fill="none" opacity=".8"/>
    <circle cx="158" cy="150" r="4" fill="#ffb35c"/><circle cx="146" cy="172" r="3" fill="#ffb35c"/>
    <circle cx="44" cy="176" r="3.5" fill="#ffb35c"/><circle cx="58" cy="86" r="2.6" fill="#ffb35c"/>`,
  imp: `${SHADOW}
    <path d="M146 150 Q188 138 184 96 L198 108 L176 122 Q186 156 150 168Z" fill="#9a3412"/>
    <path d="M58 62 L30 14 L76 40Z" fill="#7c2d12"/><path d="M142 62 L170 14 L124 40Z" fill="#7c2d12"/>
    <path d="M56 56 L40 28 L66 44Z" fill="#f59e0b"/><path d="M144 56 L160 28 L134 44Z" fill="#f59e0b"/>
    <ellipse cx="100" cy="128" rx="52" ry="62" fill="#c2410c"/>
    <ellipse cx="100" cy="146" rx="34" ry="42" fill="#ea7a3c"/>
    <circle cx="100" cy="72" r="42" fill="#d94f10"/>
    <path d="M60 78 L34 66 L52 94Z" fill="#c2410c"/><path d="M140 78 L166 66 L148 94Z" fill="#c2410c"/>
    <circle cx="84" cy="68" r="8" fill="#fff7ed"/><circle cx="116" cy="68" r="8" fill="#fff7ed"/>
    <circle cx="85" cy="69" r="3.6" fill="#1c0f06"/><circle cx="115" cy="69" r="3.6" fill="#1c0f06"/>
    <path d="M74 52 L94 60 M126 52 L106 60" stroke="#7c2d12" stroke-width="5" stroke-linecap="round"/>
    <path d="M76 92 Q100 112 124 92 L118 104 L110 94 L102 106 L94 94 L84 104Z" fill="#451a03"/>
    <path d="M52 116 Q22 132 26 160 L44 152 L38 168 L58 146Z" fill="#9a3412"/>
    <path d="M148 116 Q178 132 174 160 L156 152 L162 168 L142 146Z" fill="#9a3412"/>
    <path d="M72 188 h22 l4 10 H66Z M106 188 h22 l6 10 h-32Z" fill="#7c2d12"/>
    <circle cx="100" cy="128" r="6" fill="#7c2d12"/>
    <path d="M84 158 q16 8 32 0" stroke="#9a3412" stroke-width="3" fill="none"/>`,
  moth: `${SHADOW}
    <ellipse cx="46" cy="96" rx="42" ry="66" transform="rotate(-26 46 96)" fill="#b45309"/>
    <ellipse cx="154" cy="96" rx="42" ry="66" transform="rotate(26 154 96)" fill="#b45309"/>
    <ellipse cx="50" cy="100" rx="28" ry="48" transform="rotate(-26 50 100)" fill="#d97706"/>
    <ellipse cx="150" cy="100" rx="28" ry="48" transform="rotate(26 150 100)" fill="#d97706"/>
    <circle cx="42" cy="76" r="13" fill="#451a03"/><circle cx="42" cy="76" r="7" fill="#f59e0b"/><circle cx="42" cy="76" r="3" fill="#451a03"/>
    <circle cx="158" cy="76" r="13" fill="#451a03"/><circle cx="158" cy="76" r="7" fill="#f59e0b"/><circle cx="158" cy="76" r="3" fill="#451a03"/>
    <circle cx="62" cy="130" r="7" fill="#78350f"/><circle cx="138" cy="130" r="7" fill="#78350f"/>
    <path d="M88 44 Q64 8 44 16 M112 44 Q136 8 156 16" stroke="#78350f" stroke-width="4" fill="none"/>
    <circle cx="42" cy="17" r="6" fill="#f59e0b"/><circle cx="158" cy="17" r="6" fill="#f59e0b"/>
    <ellipse cx="100" cy="118" rx="24" ry="66" fill="#92400e"/>
    <path d="M78 92 h44 M78 116 h44 M80 140 h40 M84 162 h32" stroke="#5f2d0e" stroke-width="5"/>
    <circle cx="100" cy="58" r="24" fill="#a85a18"/>
    <circle cx="91" cy="56" r="6" fill="#1c0f06"/><circle cx="109" cy="56" r="6" fill="#1c0f06"/>
    <circle cx="93" cy="54" r="2" fill="#fff3c4"/><circle cx="111" cy="54" r="2" fill="#fff3c4"/>
    <path d="M84 128 L58 160 M116 128 L142 160 M84 152 L62 182 M116 152 L138 182" stroke="#5f2d0e" stroke-width="5" stroke-linecap="round"/>`,
  brute: `${SHADOW}
    <path d="M42 196 L50 84 Q54 40 100 34 Q146 40 150 84 L158 196Z" fill="#44403c"/>
    <path d="M50 84 Q54 40 100 34 L100 196 L42 196Z" fill="#57534e"/>
    <path d="M62 60 L84 96 L70 128 M132 54 L116 92 L134 124 M92 150 L108 176" stroke="#f97316" stroke-width="4" fill="none"/>
    <path d="M62 60 L84 96 L70 128" stroke="#fbbf24" stroke-width="1.8" fill="none"/>
    <rect x="64" y="58" width="72" height="52" rx="16" fill="#292524"/>
    <circle cx="84" cy="80" r="6" fill="#fbbf24"/><circle cx="116" cy="80" r="6" fill="#fbbf24"/>
    <path d="M70 66 L94 74 M130 66 L106 74" stroke="#0c0a09" stroke-width="7" stroke-linecap="round"/>
    <path d="M76 100 L86 90 L94 102 L104 90 L112 102 L122 92 L126 104 H74Z" fill="#e7e5e4"/>
    <circle cx="38" cy="150" r="27" fill="#44403c"/><circle cx="162" cy="150" r="27" fill="#44403c"/>
    <path d="M20 138 h36 M144 138 h36" stroke="#292524" stroke-width="5"/>
    <path d="M52 96 L30 132 M148 96 L170 132" stroke="#44403c" stroke-width="24" stroke-linecap="round"/>
    <path d="M74 34 L86 12 L98 30 L112 10 L124 34Z" fill="#292524"/>
    <circle cx="100" cy="140" r="13" fill="#7c2d12"/><path d="M100 130 c7 7 7 14 0 19 c-7 -5 -7 -12 0 -19Z" fill="#fb923c"/>`,
  wraith: `${SHADOW}
    <path d="M100 10 C140 26 152 70 142 128 L150 192 L124 168 L108 196 L94 166 L76 194 L62 164 L46 188 L56 124 C46 68 60 26 100 10Z" fill="#3b1470"/>
    <path d="M100 10 C140 26 152 70 142 128 L150 192 L124 168 L116 120 C124 70 118 34 100 10Z" fill="#2a0a54"/>
    <path d="M64 60 C70 110 64 150 54 182 M136 60 C132 112 138 150 146 180" stroke="#5b21b6" stroke-width="4" fill="none" opacity=".8"/>
    <ellipse cx="100" cy="62" rx="30" ry="36" fill="#170833"/>
    <ellipse cx="88" cy="58" rx="6" ry="9" fill="#e9d5ff"/><ellipse cx="112" cy="58" rx="6" ry="9" fill="#e9d5ff"/>
    <ellipse cx="100" cy="82" rx="7" ry="12" fill="#000"/>
    <path d="M88 96 q-2 22 -8 30 M112 96 q2 18 8 26" stroke="#170833" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M56 118 Q28 132 24 158 L42 150 L36 166 L58 142Z" fill="#2a0a54"/>
    <path d="M142 112 L176 62 L186 54 L156 122Z" fill="#c4b5fd"/>
    <path d="M176 62 L192 34 L184 70Z" fill="#ede9fe"/>
    <path d="M182 78 q4 14 -2 22 q-7 -8 -2 -22Z" fill="#170833"/>
    <ellipse cx="100" cy="198" rx="52" ry="7" fill="#170833" opacity=".85"/>
    <circle cx="66" cy="140" r="3" fill="#a78bfa"/><circle cx="132" cy="152" r="2.6" fill="#a78bfa"/>`,
  golem: `${SHADOW}
    <path d="M100 26 C132 40 144 76 142 122 L156 168 H44 L58 122 C56 76 68 40 100 26Z" fill="#7d8fa3"/>
    <path d="M100 26 C132 40 144 76 142 122 L156 168 H100Z" fill="#5d7186"/>
    <rect x="86" y="8" width="28" height="22" rx="6" fill="#47586b"/>
    <circle cx="100" cy="8" r="9" fill="none" stroke="#94a9bd" stroke-width="6"/>
    <path d="M58 122 H142 M52 146 H148" stroke="#d9a441" stroke-width="5"/>
    <path d="M44 168 H156 L162 186 H38Z" fill="#47586b"/>
    <circle cx="100" cy="176" r="11" fill="#334155"/>
    <path d="M78 44 L92 72 L82 98 L96 122" stroke="#1e293b" stroke-width="4" fill="none"/>
    <path d="M126 52 L114 80 L128 104" stroke="#1e293b" stroke-width="3.4" fill="none"/>
    <rect x="66" y="82" width="68" height="13" rx="6" fill="#0f172a"/>
    <circle cx="86" cy="88" r="4.6" fill="#7dd3fc"/><circle cx="114" cy="88" r="4.6" fill="#7dd3fc"/>
    <g fill="none" stroke="#bae6fd" stroke-width="2.6" opacity=".9">
      <circle cx="100" cy="128" r="15"/><path d="M100 116 V140 M88 128 H112"/></g>
    <path d="M58 104 Q26 118 24 150 L46 146 L40 164 L62 136Z" fill="#5d7186"/>
    <path d="M142 104 Q174 118 176 150 L154 146 L160 164 L138 136Z" fill="#47586b"/>
    <path d="M70 58 q30 -12 60 0" stroke="#cbd5e1" stroke-width="4" fill="none" opacity=".7"/>`,
  hound: `${SHADOW}
    <path d="M40 118 Q6 100 14 62 L30 84 Q24 110 48 128Z" fill="#9a3412"/>
    <path d="M14 62 C2 44 10 28 22 18 C20 36 30 44 34 56 C28 70 18 72 14 62Z" fill="#f97316"/>
    <ellipse cx="102" cy="132" rx="64" ry="42" fill="#7c3f16"/>
    <ellipse cx="102" cy="146" rx="48" ry="28" fill="#93501d"/>
    <path d="M58 104 L76 76 L88 104 L104 74 L114 104 L130 80 L134 110 Q96 92 58 104Z" fill="#ea580c"/>
    <circle cx="156" cy="96" r="34" fill="#8a4718"/>
    <path d="M138 74 L126 36 L156 58Z" fill="#5f2d0e"/><path d="M168 70 L176 32 L188 64Z" fill="#5f2d0e"/>
    <path d="M140 66 L134 46 L150 58Z" fill="#f59e0b"/>
    <ellipse cx="182" cy="112" rx="20" ry="15" fill="#a85a18"/>
    <circle cx="194" cy="106" r="6" fill="#1c0f06"/>
    <path d="M168 124 L176 112 L183 126 L190 114 L196 124 Q182 134 168 124Z" fill="#fff7ed"/>
    <circle cx="152" cy="92" r="5.5" fill="#fbbf24"/><circle cx="152" cy="92" r="2.4" fill="#1c0f06"/>
    <path d="M64 162 v30 M84 168 v24 M128 168 v24 M148 160 v32" stroke="#5f2d0e" stroke-width="13" stroke-linecap="round"/>
    <path d="M52 196 h24 M118 196 h24" stroke="#e7e5e4" stroke-width="5" stroke-linecap="round"/>
    <rect x="126" y="116" width="34" height="11" rx="5" transform="rotate(24 143 121)" fill="#6d1f12"/>
    <circle cx="150" cy="136" r="7" fill="#d9a441"/>`,
  keeper: `${SHADOW}
    <rect x="48" y="30" width="104" height="164" rx="18" fill="#14532d"/>
    <rect x="48" y="30" width="52" height="164" rx="18" fill="#166534"/>
    <rect x="62" y="44" width="76" height="136" rx="12" fill="none" stroke="#d9a441" stroke-width="4"/>
    <circle cx="100" cy="96" r="34" fill="#052e16" stroke="#d9a441" stroke-width="5"/>
    <circle cx="100" cy="96" r="24" fill="none" stroke="#4ade80" stroke-width="3"/>
    <path d="M100 74 V96 L116 106" stroke="#bbf7d0" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="88" r="4" fill="#4ade80"/><circle cx="112" cy="88" r="4" fill="#4ade80"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${100 + 29 * Math.cos(i * Math.PI / 3)}" cy="${96 + 29 * Math.sin(i * Math.PI / 3)}" r="3.4" fill="#d9a441"/>`).join('')}
    <rect x="88" y="142" width="24" height="34" rx="5" fill="#052e16"/>
    <circle cx="100" cy="154" r="6" fill="#d9a441"/><rect x="97" y="154" width="6" height="14" fill="#d9a441"/>
    <path d="M48 84 Q16 96 18 128 L40 120 L34 138 L52 112Z" fill="#14532d"/>
    <path d="M152 84 Q186 72 190 44 L172 52 L178 34 L156 62Z" fill="#14532d"/>
    <circle cx="186" cy="38" r="11" fill="none" stroke="#d9a441" stroke-width="6"/>
    <path d="M186 49 V78 M186 66 h13 M186 78 h11" stroke="#d9a441" stroke-width="6"/>
    <path d="M66 30 L78 10 L92 26 L106 8 L120 26 L132 12 L138 30Z" fill="#d9a441"/>`,
  knight: `${SHADOW}
    <path d="M100 16 C126 26 134 54 130 86 L144 196 H56 L70 86 C66 54 74 26 100 16Z" fill="#7f1d1d"/>
    <path d="M70 86 L56 196 H84 L86 92Z" fill="#991b1b"/>
    <path d="M100 8 C122 14 130 34 128 58 L124 84 H76 L72 58 C70 34 78 14 100 8Z" fill="#9ca3af"/>
    <path d="M100 8 C122 14 130 34 128 58 L124 84 H100Z" fill="#6b7280"/>
    <path d="M100 10 C96 -8 118 -14 132 -4 C118 2 112 8 108 16Z" fill="#dc2626"/>
    <rect x="80" y="46" width="40" height="9" rx="4" fill="#111827"/>
    <circle cx="91" cy="50" r="3" fill="#fca5a5"/><circle cx="109" cy="50" r="3" fill="#fca5a5"/>
    <path d="M100 58 V82 M86 68 h28" stroke="#374151" stroke-width="3"/>
    <path d="M72 96 H128 L124 138 H76Z" fill="#b91c1c"/>
    <path d="M100 102 c9 10 9 20 0 27 c-9 -7 -9 -17 0 -27Z" fill="#fbbf24"/>
    <path d="M62 92 L34 108 L40 166 L66 184 L72 120Z" fill="#6b7280" stroke="#d1d5db" stroke-width="3"/>
    <path d="M52 116 c7 8 7 16 0 21 c-7 -5 -7 -13 0 -21Z" fill="#dc2626"/>
    <path d="M136 100 L172 34 L182 26 L150 108Z" fill="#e5e7eb"/>
    <path d="M172 34 C186 18 184 4 176 -6 C190 8 192 26 182 40Z" fill="#f97316"/>
    <rect x="128" y="104" width="30" height="8" rx="3" transform="rotate(-38 143 108)" fill="#d9a441"/>
    <rect x="72" y="146" width="56" height="10" fill="#374151"/>`,
  auditor: `${SHADOW}
    <path d="M100 30 C142 44 156 92 150 146 L166 202 H34 L50 146 C44 92 58 44 100 30Z" fill="#6d28d9"/>
    <path d="M100 30 C142 44 156 92 150 146 L166 202 H104Z" fill="#4c1d95"/>
    <path d="M58 70 C52 120 56 166 48 202 M142 70 C148 120 144 166 152 202" stroke="#d9a441" stroke-width="3.4" fill="none" opacity=".85"/>
    <path d="M62 44 L40 6 L78 28 L100 0 L122 28 L160 6 L138 44Z" fill="#d9a441"/>
    <circle cx="100" cy="26" r="8" fill="#dc2626"/><circle cx="62" cy="34" r="5" fill="#7e22ce"/><circle cx="138" cy="34" r="5" fill="#7e22ce"/>
    <ellipse cx="100" cy="72" rx="34" ry="40" fill="#2a0a54" stroke="#a855f7" stroke-width="2.5"/>
    <ellipse cx="86" cy="68" rx="7" ry="10" fill="#f5d0fe"/><ellipse cx="114" cy="68" rx="7" ry="10" fill="#f5d0fe"/>
    <path d="M84 94 Q100 104 116 94" stroke="#e9d5ff" stroke-width="3.4" fill="none"/>
    <path d="M92 100 q-1 16 -6 24 M108 100 q1 14 6 20" stroke="#dc2626" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="70" y="122" width="60" height="46" rx="6" fill="#7e22ce" stroke="#d9a441" stroke-width="3"/>
    <path d="M78 134 H122 M78 146 H114 M78 158 H120" stroke="#e9d5ff" stroke-width="3"/>
    <circle cx="122" cy="160" r="11" fill="#dc2626"/><text x="122" y="165" text-anchor="middle" font-size="12" fill="#fff" font-weight="bold">§</text>
    <g stroke="#d9a441" stroke-width="4" fill="none">
      <path d="M44 108 V64 M14 76 H74 M14 76 L4 100 H24Z M74 76 L64 100 H84Z"/></g>
    <circle cx="14" cy="94" r="5" fill="#fbbf24"/><circle cx="74" cy="94" r="5" fill="#fbbf24"/>
    <path d="M150 104 L184 84 L192 96 L158 124Z" fill="#2a0450"/>
    <rect x="172" y="62" width="14" height="30" rx="5" fill="#7c2d12"/>
    <rect x="160" y="90" width="38" height="16" rx="4" fill="#dc2626"/>
    <text x="179" y="103" text-anchor="middle" font-size="11" fill="#fff" font-weight="bold">DUE</text>
    <path d="M40 150 q60 22 120 0" stroke="#574b66" stroke-width="5" fill="none"/>`,
  pawnbroker: `${SHADOW}
    <path d="M100 66 C128 76 138 108 134 148 L142 198 H58 L66 148 C62 108 72 76 100 66Z" fill="#14532d"/>
    <path d="M80 104 H120 L126 198 H74Z" fill="#e8dcc0"/><rect x="88" y="150" width="24" height="20" rx="3" fill="#d8c9a3" stroke="#b98d54"/><circle cx="96" cy="156" r="4" fill="#fbbf24"/><circle cx="106" cy="158" r="4" fill="#fbbf24"/>
    <path d="M80 104 H120 L122 126 H78Z" fill="#c9b183"/><path d="M88 96 L100 104 L112 96 L112 110 L100 104 L88 110Z" fill="#7c2d12"/>
    <circle cx="100" cy="52" r="30" fill="#d99a68"/>
    <path d="M70 48 Q72 18 100 16 Q128 18 130 48 L122 40 Q100 30 78 40Z" fill="#4a2c14"/>
    <circle cx="88" cy="52" r="11" fill="none" stroke="#d9a441" stroke-width="3"/>
    <circle cx="112" cy="52" r="11" fill="none" stroke="#d9a441" stroke-width="3"/>
    <path d="M99 52 h2 M77 50 L68 46 M123 50 L132 46" stroke="#d9a441" stroke-width="3"/>
    <circle cx="88" cy="52" r="2.8" fill="#2b1708"/><circle cx="112" cy="52" r="2.8" fill="#2b1708"/>
    <path d="M84 72 Q100 84 116 72 L112 88 Q100 94 88 88Z" fill="#e7e5e4"/>
    <path d="M90 66 Q100 70 110 66" stroke="#8a5a2b" stroke-width="3" fill="none"/>
    <circle cx="100" cy="112" r="9" fill="#d9a441"/><text x="100" y="117" text-anchor="middle" font-size="12" fill="#451a03" font-weight="bold">¢</text>
    <g stroke="#d9a441" stroke-width="3.6" fill="none">
      <path d="M148 132 V92 M122 102 H174 M122 102 L114 124 H130Z M174 102 L166 124 H182Z"/></g>
    <circle cx="122" cy="118" r="4.6" fill="#fbbf24"/><circle cx="174" cy="118" r="4.6" fill="#fbbf24"/>
    <path d="M66 118 Q38 130 36 156 L56 150 L50 166 L70 142Z" fill="#14532d"/>
    <g fill="#fbbf24"><ellipse cx="44" cy="168" rx="15" ry="6"/><ellipse cx="44" cy="160" rx="15" ry="6"/>
    <ellipse cx="44" cy="152" rx="15" ry="6"/></g>`,
};
export function characterSvg(art, cls = '') {
  return `<svg class="char-svg ${cls}" viewBox="0 0 200 210" aria-hidden="true">${CHARACTERS[art] || CHARACTERS.imp}</svg>`;
}
export function slashSvg() {
  return `<svg class="slash-svg" viewBox="0 0 200 210" aria-hidden="true">
    <path d="M42 26 L158 184" stroke="#fff7ed" stroke-width="10" stroke-linecap="round" opacity=".95"/>
    <path d="M42 26 L158 184" stroke="#ef4444" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M150 52 L84 150" stroke="#fde68a" stroke-width="5" stroke-linecap="round" opacity=".8"/>
    <g fill="#fbbf24"><circle cx="100" cy="104" r="6"/><circle cx="72" cy="76" r="4"/><circle cx="130" cy="132" r="4.6"/>
    <circle cx="126" cy="70" r="3.4"/><circle cx="76" cy="140" r="3.4"/></g></svg>`;
}

// Painted art panel for every card: a small original scene per card,
// framed by kind colour. viewBox 0 0 120 64.
const F = (x, y, s, c = '#f97316', c2 = '#fbbf24') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -18 C10 -4 11 8 5 15 C2 19 -2 19 -5 15 C-11 8 -9 -5 0 -18Z" fill="${c}"/>
   <path transform="translate(${x} ${y + 4 * s}) scale(${s * 0.55})" d="M0 -18 C10 -4 11 8 5 15 C2 19 -2 19 -5 15 C-11 8 -9 -5 0 -18Z" fill="${c2}"/>`;
const SHIELD = (x, y, s, c = '#7dd3fc', c2 = '#0369a1') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 L16 -13 V4 C16 15 8 21 0 25 C-8 21 -16 15 -16 4 V-13Z" fill="${c2}" stroke="${c}" stroke-width="3"/>
   <path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 V19 M-10 -8 H10" stroke="${c}" stroke-width="3"/>`;
const BOOK = (x, y, s, c = '#6d1f12') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -16 C-10 -22 -22 -22 -30 -17 V17 C-22 12 -10 12 0 18 C10 12 22 12 30 17 V-17 C22 -22 10 -22 0 -16Z" fill="#f3e2c7" stroke="${c}" stroke-width="3.4"/>
   <path d="M0 -16 V18" stroke="${c}" stroke-width="2.6"/>
   <path d="M-24 -8 H-7 M-24 0 H-7 M-24 8 H-9 M7 -8 H24 M7 0 H24 M7 8 H22" stroke="#8a5a2b" stroke-width="2.4"/></g>`;
const SWORD = (x, y, r = 38, c = '#e5e7eb') =>
  `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 -30 L5 -12 V16 H-5 V-12Z" fill="${c}"/>
   <rect x="-13" y="16" width="26" height="5" rx="2" fill="#d9a441"/><rect x="-3" y="21" width="6" height="11" fill="#5f2d0e"/>
   <circle cx="0" cy="35" r="4.4" fill="#d9a441"/></g>`;
const COIN = (x, y, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fbbf24" stroke="#b45309" stroke-width="2.4"/>
   <text x="${x}" y="${y + r * 0.42}" text-anchor="middle" font-size="${r * 1.15}" font-weight="bold" fill="#92400e">¢</text>`;
const STAR = (x, y, s, c = '#fde68a') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 L3.4 -3.4 L14 0 L3.4 3.4 L0 14 L-3.4 3.4 L-14 0 L-3.4 -3.4Z" fill="${c}"/>`;
const CARD_ART = {
  ember_strike: SWORD(60, 30) + F(86, 22, 1) + F(36, 46, 0.7),
  ash_guard: SHIELD(60, 30, 1.25) + F(28, 48, 0.55, '#9ca3af', '#e5e7eb') + F(92, 48, 0.55, '#9ca3af', '#e5e7eb'),
  kindle: `<rect x="50" y="30" width="20" height="28" rx="4" fill="#e8dcc0"/><path d="M50 38 q10 7 20 0 v-8 H50Z" fill="#c9b183"/>`
    + F(60, 18, 0.95) + STAR(30, 20, 0.6) + STAR(92, 26, 0.5),
  twin_sparks: STAR(42, 28, 1.5) + STAR(80, 36, 1.15, '#fb923c') + F(62, 52, 0.55),
  ledger_cut: BOOK(52, 34, 0.95) + SWORD(86, 26, 48) + COIN(96, 52, 8),
  cinder_wall: `<g fill="#9a3412" stroke="#5f2d0e" stroke-width="2">
      <rect x="18" y="16" width="84" height="13"/><rect x="18" y="31" width="84" height="13"/><rect x="18" y="46" width="84" height="13"/></g>
    <path d="M46 16 V29 M74 16 V29 M32 31 V44 M60 31 V44 M88 31 V44 M46 46 V59 M74 46 V59" stroke="#5f2d0e" stroke-width="2.4"/>`
    + F(60, 8, 0.6),
  smoke_step: `<g fill="#cbd5e1" opacity=".85"><ellipse cx="38" cy="44" rx="20" ry="10"/><ellipse cx="66" cy="34" rx="24" ry="12"/>
      <ellipse cx="90" cy="46" rx="17" ry="9"/></g><path d="M30 24 q14 -10 26 0 q14 10 28 0" stroke="#e2e8f0" stroke-width="4" fill="none"/>`
    + STAR(96, 16, 0.55),
  stoke: `<ellipse cx="60" cy="52" rx="38" ry="10" fill="#292524"/>
    <g fill="#44403c"><circle cx="38" cy="48" r="11"/><circle cx="60" cy="44" r="13"/><circle cx="82" cy="48" r="11"/></g>
    <path d="M34 44 l8 6 M56 38 l8 8 M78 42 l7 7" stroke="#f97316" stroke-width="3.4"/>` + F(60, 22, 1.05),
  read_the_ashes: BOOK(60, 34, 1.05, '#0369a1') + STAR(60, 12, 0.7, '#7dd3fc') + F(96, 16, 0.5),
  sapping_hex: `<circle cx="60" cy="32" r="24" fill="none" stroke="#c084fc" stroke-width="3.4"/>
    <path d="M60 12 L78 44 H42Z" fill="none" stroke="#c084fc" stroke-width="3"/>
    <path d="M60 22 V42 M50 34 L60 44 L70 34" stroke="#e9d5ff" stroke-width="4.4" fill="none"/>`,
  crack_the_shell: SHIELD(52, 32, 1.2, '#fca5a5', '#7f1d1d')
    + `<path d="M52 12 L60 28 L48 40 L58 54" stroke="#111827" stroke-width="3.6" fill="none"/>
       <g transform="translate(88 24) rotate(34)"><rect x="-16" y="-11" width="32" height="17" rx="4" fill="#6b7280"/>
       <rect x="-3.4" y="6" width="7" height="26" fill="#5f2d0e"/></g>`,
  sweeping_flame: F(30, 36, 1.25) + F(60, 28, 1.55) + F(90, 36, 1.25)
    + `<path d="M8 56 Q60 42 112 56" stroke="#f59e0b" stroke-width="4" fill="none"/>`,
  anvil_drop: `<path d="M24 24 H96 L78 38 H66 V48 H54 V38 H42Z" fill="#4b5563"/>
    <rect x="38" y="48" width="44" height="9" rx="3" fill="#374151"/>
    <path d="M60 2 V14 M48 6 L54 15 M72 6 L66 15" stroke="#fde68a" stroke-width="3.6"/>` + STAR(24, 50, 0.55) + STAR(98, 50, 0.55),
  second_wind: `<path d="M16 26 q34 -18 62 -4 q14 7 4 16 q-9 8 -18 -1 M12 44 q40 -16 76 -2" stroke="#86efac" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M88 12 c12 2 16 12 12 22 c-11 -1 -17 -9 -12 -22Z" fill="#22c55e"/>`,
  iron_ledger: BOOK(52, 34, 0.95, '#374151') + SHIELD(90, 34, 0.78, '#d1d5db', '#4b5563'),
  furnace_heart: `<path d="M60 56 C28 36 30 12 48 10 C56 9 60 15 60 20 C60 15 64 9 72 10 C90 12 92 36 60 56Z" fill="#b91c1c"/>`
    + F(60, 30, 0.85, '#fbbf24', '#fff3c4'),
  bellows: `<path d="M22 32 L74 14 L74 50Z" fill="#92400e"/><path d="M22 32 L74 22 M22 32 L74 42" stroke="#5f2d0e" stroke-width="3"/>
    <rect x="74" y="12" width="12" height="40" rx="4" fill="#6d1f12"/><path d="M86 32 h16" stroke="#9ca3af" stroke-width="7"/>
    <path d="M14 24 q-8 8 0 16" stroke="#bae6fd" stroke-width="4" fill="none"/>`,
  chain_reaction: `<g fill="none" stroke="#d1d5db" stroke-width="5">
      <ellipse cx="36" cy="38" rx="17" ry="11" transform="rotate(-32 36 38)"/>
      <ellipse cx="62" cy="28" rx="17" ry="11" transform="rotate(-32 62 28)"/>
      <ellipse cx="88" cy="18" rx="17" ry="11" transform="rotate(-32 88 18)"/></g>`
    + STAR(92, 46, 0.9, '#fb923c') + F(28, 54, 0.55),
  pyre_offering: `<g stroke="#5f2d0e" stroke-width="8" stroke-linecap="round">
      <path d="M28 54 L92 44 M92 54 L28 44 M40 58 H84"/></g>` + F(60, 28, 1.5) + F(38, 38, 0.8) + F(82, 38, 0.8),
  mirror_plate: `<ellipse cx="60" cy="30" rx="27" ry="25" fill="#bae6fd" stroke="#d9a441" stroke-width="5"/>
    <path d="M44 44 L72 14 M56 48 L80 22" stroke="#f0f9ff" stroke-width="5" opacity=".85"/>
    <rect x="55" y="54" width="10" height="9" fill="#92400e"/>` + STAR(94, 14, 0.6),
  wildfire: `<path d="M14 60 L48 20 L60 34 L74 16 L106 60Z" fill="#44403c"/>`
    + F(48, 26, 0.9) + F(74, 22, 1.05) + F(60, 44, 1.2) + F(28, 50, 0.7) + F(94, 50, 0.7),
  executioners_ink: `<rect x="38" y="30" width="34" height="28" rx="6" fill="#4c1d95" stroke="#c084fc" stroke-width="3"/>
    <ellipse cx="55" cy="30" rx="17" ry="6" fill="#dc2626"/>
    <path d="M66 28 L96 4 L102 0 L78 32Z" fill="#e9d5ff"/><path d="M96 4 L108 -6 L102 12Z" fill="#fff"/>
    <path d="M84 40 q4 12 -2 18 q-6 -6 -2 -18Z" fill="#dc2626"/>`,
  debt_collector: `<g stroke="#d9a441" stroke-width="4" fill="none">
      <path d="M60 6 V46 M28 16 H92 M28 16 L18 36 H38Z M92 16 L82 36 H102Z M42 54 H78"/></g>`
    + COIN(28, 30, 7) + COIN(92, 30, 7) + COIN(60, 58, 6),
  phoenix_page: BOOK(48, 38, 0.9, '#b45309')
    + `<path d="M78 52 C66 30 78 8 102 2 C104 28 94 48 78 52Z" fill="#f97316"/>
       <path d="M80 50 C88 34 94 20 100 6" stroke="#fbbf24" stroke-width="3.4" fill="none"/>` + F(96, 48, 0.6),
  grand_finale: STAR(34, 22, 1.1, '#f0abfc') + STAR(84, 18, 1.3, '#fde68a') + STAR(60, 40, 1, '#7dd3fc')
    + `<g stroke="#fbbf24" stroke-width="2.6"><path d="M34 34 V56 M84 32 V58 M60 50 V62"/></g>` + F(60, 56, 0.5),
  overdraft: `<path d="M38 4 h44 v52 l-8 -6 l-8 6 l-8 -6 l-8 6 l-6 -5 l-6 5Z" fill="#f3e2c7" stroke="#8a5a2b" stroke-width="3"/>
    <path d="M46 16 H74 M46 26 H74 M46 36 H66" stroke="#8a5a2b" stroke-width="3"/>
    <text x="60" y="52" text-anchor="middle" font-size="13" font-weight="bold" fill="#b91c1c">-3¢</text>`,
};
const KIND_BG = {
  attack: ['#7c2d12', '#451a03'], skill: ['#0c4a6e', '#082f49'], power: ['#581c87', '#2e1065'],
};
export function cardArtSvg(id, kind) {
  const [a, b] = KIND_BG[kind] || KIND_BG.attack;
  return `<svg class="card-art-svg" viewBox="0 0 120 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="ca-${kind}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <rect width="120" height="64" fill="url(#ca-${kind})"/>
    <circle cx="60" cy="34" r="30" fill="#fff" opacity=".09"/>
    ${CARD_ART[id] || STAR(60, 32, 1.6)}
    <rect width="120" height="64" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
  </svg>`;
}
