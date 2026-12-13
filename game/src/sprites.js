// Hand-drawn SVG fighters: the Emberwalker and every foe in the spire.
// Each sprite is original vector art (no emoji), built from a shared
// silhouette kit — cloak, horns, wings, stone — tinted per creature.

const eye = (x, y, r, fill = '#1c0f14') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>` +
  `<circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.32}" fill="#fff"/>`;
const glowEye = (x, y, r, fill) =>
  `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${fill}" opacity="0.35"/>` +
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const shadow = `<ellipse cx="100" cy="186" rx="58" ry="10" fill="rgba(0,0,0,.45)"/>`;
const wrap = (inner) =>
  `<svg viewBox="0 0 200 200" class="sprite" role="img" aria-hidden="true">${shadow}${inner}</svg>`;

export function heroSprite() {
  return wrap(`
    <path d="M100 34 L138 168 Q100 182 62 168 Z" fill="#2b3a8f"/>
    <path d="M100 34 L138 168 Q118 176 100 178 Z" fill="#1d2968"/>
    <path d="M62 168 Q100 182 138 168 L132 150 Q100 162 68 150 Z" fill="#f5b942"/>
    <circle cx="100" cy="72" r="30" fill="#ffd9b0"/>
    <path d="M64 74 Q66 30 100 26 Q136 30 136 74 L124 62 Q100 50 76 62 Z" fill="#35479e"/>
    <path d="M100 26 Q112 8 132 12 Q116 22 112 36 Z" fill="#35479e"/>
    <circle cx="132" cy="13" r="6" fill="#ffd75e"/>
    <path d="M78 92 Q100 128 122 92 Q118 138 100 146 Q82 138 78 92Z" fill="#f2ead8"/>
    ${eye(89, 72, 4.5)}${eye(111, 72, 4.5)}
    <path d="M92 84 Q100 89 108 84" stroke="#8a5a34" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M132 96 L152 52" stroke="#7a4a12" stroke-width="7" stroke-linecap="round"/>
    <circle cx="156" cy="44" r="17" fill="#ff7a2f" opacity="0.35"/>
    <path d="M156 26 Q168 44 156 60 Q144 44 156 26Z" fill="#ffb347"/>
    <path d="M156 38 Q163 47 156 56 Q149 47 156 38Z" fill="#ffe9a8"/>
    <rect x="84" y="118" width="32" height="10" rx="5" fill="#8a5a1e"/>
    <circle cx="100" cy="123" r="7" fill="#ff5a1f"/>`);
}

const SPRITES = {
  cinderImp: () => wrap(`
    <path d="M100 62 L132 172 Q100 184 68 172 Z" fill="#8f2418"/>
    <circle cx="100" cy="66" r="34" fill="#c73e2a"/>
    <path d="M72 48 Q48 30 44 8 Q68 16 80 36Z" fill="#f2d5a0"/>
    <path d="M128 48 Q152 30 156 8 Q132 16 120 36Z" fill="#f2d5a0"/>
    <path d="M66 66 L40 52 L58 84Z" fill="#a83222"/><path d="M134 66 L160 52 L142 84Z" fill="#a83222"/>
    ${glowEye(86, 64, 5, '#ffd75e')}${glowEye(114, 64, 5, '#ffd75e')}
    <path d="M82 86 Q100 98 118 86 L112 96 L104 88 L96 96 L88 88Z" fill="#fff3d6"/>
    <path d="M100 20 Q110 36 100 48 Q90 36 100 20Z" fill="#ffb347"/>
    <path d="M70 128 Q46 118 40 96" stroke="#c73e2a" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M130 128 Q154 118 160 96" stroke="#c73e2a" stroke-width="11" fill="none" stroke-linecap="round"/>`),
  frostWisp: () => wrap(`
    <path d="M100 22 Q146 60 140 118 Q132 152 118 138 Q108 162 96 140 Q84 164 74 138 Q58 154 60 114 Q54 58 100 22Z"
      fill="#bfe9ff" opacity="0.92"/>
    <path d="M100 22 Q146 60 140 118 Q132 152 118 138 Q112 126 116 100 Q124 52 100 22Z" fill="#7fd8ff" opacity="0.7"/>
    ${glowEye(84, 82, 6, '#0b4a73')}${glowEye(116, 82, 6, '#0b4a73')}
    <ellipse cx="100" cy="108" rx="9" ry="13" fill="#0b4a73"/>
    <path d="M62 44 L74 30 L78 48Z" fill="#e6f7ff"/><path d="M138 44 L126 30 L122 48Z" fill="#e6f7ff"/>
    <circle cx="52" cy="96" r="5" fill="#e6f7ff"/><circle cx="150" cy="80" r="4" fill="#e6f7ff"/>
    <circle cx="142" cy="130" r="5" fill="#bfe9ff"/>`),
  stoneGolem: () => wrap(`
    <path d="M52 84 L70 40 L130 40 L148 84 L140 176 L60 176Z" fill="#8d8578"/>
    <path d="M100 40 L130 40 L148 84 L140 176 L100 176Z" fill="#6f675a"/>
    <path d="M70 40 L84 18 L116 18 L130 40Z" fill="#a39a89"/>
    <rect x="66" y="62" width="68" height="14" rx="7" fill="#4c463c"/>
    ${glowEye(84, 69, 5, '#ffd75e')}${glowEye(116, 69, 5, '#ffd75e')}
    <path d="M78 108 L122 108" stroke="#4c463c" stroke-width="7" stroke-linecap="round"/>
    <path d="M86 108 L86 120 M100 108 L100 122 M114 108 L114 120" stroke="#4c463c" stroke-width="5"/>
    <path d="M60 96 L28 140 Q22 162 44 164 L62 150Z" fill="#7d7567"/>
    <path d="M140 96 L172 140 Q178 162 156 164 L138 150Z" fill="#5d564b"/>
    <path d="M72 132 L96 142 L88 160" stroke="#ffd75e" stroke-width="4" fill="none"/>
    <circle cx="100" cy="150" r="9" fill="#ffb347"/><circle cx="100" cy="150" r="4.5" fill="#ffe9a8"/>
    <path d="M58 52 Q70 44 78 52 Q68 60 58 52Z" fill="#57a773"/>`),
  ashHound: () => wrap(`
    <path d="M46 128 Q44 92 84 84 L128 84 Q158 90 156 122 L148 168 L128 168 L124 138 L76 138 L70 168 L50 168Z" fill="#4a3a44"/>
    <path d="M128 84 L168 62 Q186 70 180 92 L158 112 L128 112Z" fill="#5d4854"/>
    <path d="M140 70 L132 36 L156 56Z" fill="#3a2c34"/><path d="M162 66 L164 34 L178 60Z" fill="#3a2c34"/>
    ${glowEye(158, 82, 5, '#ff7a2f')}
    <path d="M158 104 L182 96 L176 112 L156 114Z" fill="#2c2028"/>
    <path d="M164 106 L168 116 L174 105Z" fill="#fff3d6"/>
    <path d="M48 112 Q18 104 14 74 Q36 82 50 96Z" fill="#ff7a2f"/>
    <path d="M84 84 Q100 66 122 84 L112 100 Q98 90 84 100Z" fill="#ff9a3d"/>
    <path d="M70 118 Q100 108 130 118" stroke="#ff7a2f" stroke-width="5" fill="none"/>
    <circle cx="100" cy="126" r="6" fill="#ffb347"/>`),
  emberWitch: () => wrap(`
    <path d="M100 58 L140 176 Q100 188 60 176Z" fill="#4a1e5e"/>
    <path d="M100 58 L140 176 Q118 184 100 186Z" fill="#361344"/>
    <circle cx="100" cy="70" r="29" fill="#f2c9a8"/>
    <path d="M58 62 Q100 40 142 62 Q146 74 132 74 L68 74 Q54 74 58 62Z" fill="#2c1238"/>
    <path d="M76 58 Q84 12 124 4 Q104 30 118 58Z" fill="#3a1a4e"/>
    <circle cx="126" cy="6" r="6" fill="#ff7a2f"/>
    <path d="M72 84 Q64 124 78 142 L88 96Z" fill="#7a2438"/>
    <path d="M128 84 Q136 124 122 142 L112 96Z" fill="#7a2438"/>
    ${eye(89, 70, 4.5, '#5e1224')}${eye(111, 70, 4.5, '#5e1224')}
    <path d="M90 88 Q100 94 110 88" stroke="#a8324e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M96 92 L100 102 L104 92Z" fill="#ffffff"/>
    <circle cx="100" cy="128" r="10" fill="#ff5a1f"/><circle cx="100" cy="128" r="5" fill="#ffe9a8"/>
    <path d="M64 132 Q40 124 34 100" stroke="#f2c9a8" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="32" cy="92" r="13" fill="#ff7a2f" opacity="0.4"/>
    <path d="M32 76 Q42 92 32 106 Q22 92 32 76Z" fill="#ffb347"/>`),
  rimeKnight: () => wrap(`
    <path d="M100 66 L136 176 L64 176Z" fill="#33506e"/>
    <path d="M100 66 L136 176 L100 176Z" fill="#243b54"/>
    <path d="M70 44 Q70 14 100 12 Q130 14 130 44 L130 84 Q100 96 70 84Z" fill="#b9c9d9"/>
    <path d="M100 12 Q130 14 130 44 L130 84 Q114 90 100 92Z" fill="#8fa6ba"/>
    <rect x="78" y="48" width="44" height="10" rx="5" fill="#16283c"/>
    ${glowEye(90, 53, 4, '#7fd8ff')}${glowEye(110, 53, 4, '#7fd8ff')}
    <path d="M100 12 Q112 -6 134 -2 Q116 8 112 20Z" fill="#4fc3ff"/>
    <path d="M84 84 L84 176 M116 84 L116 176" stroke="#7fd8ff" stroke-width="3" opacity="0.6"/>
    <path d="M138 92 L170 130 L152 168 L128 140Z" fill="#7fa8c9"/>
    <path d="M146 108 L158 132" stroke="#e6f7ff" stroke-width="5"/>
    <path d="M62 96 L34 44" stroke="#d9e8f5" stroke-width="8" stroke-linecap="round"/>
    <path d="M34 44 L26 22 L44 34Z" fill="#e6f7ff"/>
    <circle cx="100" cy="122" r="9" fill="#4fc3ff"/><circle cx="100" cy="122" r="4" fill="#e6f7ff"/>`),
  magmaBrute: () => wrap(`
    <path d="M48 92 Q52 44 100 40 Q148 44 152 92 L146 176 L54 176Z" fill="#5e2a1a"/>
    <path d="M100 40 Q148 44 152 92 L146 176 L100 176Z" fill="#47200f"/>
    <circle cx="100" cy="76" r="32" fill="#7a3a20"/>
    <path d="M70 58 Q60 30 40 24 Q56 48 62 66Z" fill="#2c1a12"/>
    <path d="M130 58 Q140 30 160 24 Q144 48 138 66Z" fill="#2c1a12"/>
    ${glowEye(86, 74, 5.5, '#ffd75e')}${glowEye(114, 74, 5.5, '#ffd75e')}
    <path d="M78 96 Q100 108 122 96 L114 108 L104 99 L96 108 L86 99Z" fill="#ffe9a8"/>
    <path d="M52 110 L18 150 Q14 174 40 174 L58 150Z" fill="#6b3220"/>
    <path d="M148 110 L182 150 Q186 174 160 174 L142 150Z" fill="#54260f"/>
    <path d="M76 128 L96 142 L84 162 M122 124 L110 146 L128 160" stroke="#ff7a2f" stroke-width="5" fill="none"/>
    <circle cx="100" cy="148" r="11" fill="#ff5a1f"/><circle cx="100" cy="148" r="5.5" fill="#ffe9a8"/>
    <path d="M100 40 Q108 22 100 8 Q92 22 100 40Z" fill="#ffb347"/>`),
  voidSister: () => wrap(`
    <path d="M72 84 Q28 60 16 18 Q56 30 78 62Z" fill="#2c1e4e"/>
    <path d="M128 84 Q172 60 184 18 Q144 30 122 62Z" fill="#241840"/>
    <path d="M100 60 L134 178 Q100 188 66 178Z" fill="#3a2a6e"/>
    <circle cx="100" cy="68" r="28" fill="#e8ddf5"/>
    <path d="M72 66 Q74 32 100 30 Q126 32 128 66 L118 52 Q100 44 82 52Z" fill="#1e1438"/>
    <path d="M82 40 L76 16 L94 32Z" fill="#1e1438"/><path d="M118 40 L124 16 L106 32Z" fill="#1e1438"/>
    ${glowEye(89, 68, 5, '#b98ad4')}${glowEye(111, 68, 5, '#b98ad4')}
    <path d="M92 86 Q100 91 108 86" stroke="#6e4a9e" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="126" r="10" fill="#8a5aa8"/><circle cx="100" cy="126" r="5" fill="#e8ddf5"/>
    <path d="M70 130 Q48 150 44 172 M130 130 Q152 150 156 172" stroke="#3a2a6e" stroke-width="10" fill="none" stroke-linecap="round"/>`),
  spireWarden: () => wrap(`
    <path d="M100 70 L148 182 Q100 194 52 182Z" fill="#6e1420"/>
    <path d="M100 70 L148 182 Q122 190 100 192Z" fill="#4e0d16"/>
    <circle cx="100" cy="72" r="40" fill="#c73e2a"/>
    <path d="M66 52 Q34 40 26 6 Q58 16 76 40Z" fill="#2c2c34"/>
    <path d="M134 52 Q166 40 174 6 Q142 16 124 40Z" fill="#2c2c34"/>
    <path d="M62 72 L30 54 L48 94Z" fill="#a83222"/><path d="M138 72 L170 54 L152 94Z" fill="#a83222"/>
    <path d="M72 58 L92 66 M128 58 L108 66" stroke="#2c0f14" stroke-width="7" stroke-linecap="round"/>
    ${glowEye(84, 76, 6, '#ffd75e')}${glowEye(116, 76, 6, '#ffd75e')}
    <path d="M74 100 Q100 116 126 100 L118 114 L106 104 L100 116 L94 104 L82 114Z" fill="#fff3d6"/>
    <path d="M100 26 Q112 44 100 58 Q88 44 100 26Z" fill="#ffb347"/>
    <circle cx="100" cy="146" r="14" fill="#ff5a1f"/><circle cx="100" cy="146" r="7" fill="#ffe9a8"/>
    <path d="M58 138 Q30 128 22 100 M142 138 Q170 128 178 100" stroke="#c73e2a" stroke-width="13" fill="none" stroke-linecap="round"/>`),
};

export function enemySprite(id) {
  return (SPRITES[id] || SPRITES.cinderImp)();
}
