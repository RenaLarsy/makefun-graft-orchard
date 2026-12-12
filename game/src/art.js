// art.js — every picture in the game, drawn as inline SVG shapes in code.
// No image files, no network: bold flat shapes that stay readable when the
// screenshot is shrunk. Each enemy kind and each card fruit has one motif.

const svg = (body, vb = '0 0 120 120') =>
  `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

const eye = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#2b2118"/>`;
const angryEye = (x, y) => `${eye(x, y, 5)}<path d="M${x - 8} ${y - 9} L${x + 8} ${y - 4}" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round"/>`;

export function keeperArt() {
  return svg(`
    <ellipse cx="60" cy="112" rx="34" ry="6" fill="#000" opacity="0.14"/>
    <path d="M38 112 L44 66 Q60 56 76 66 L82 112 Z" fill="#3e7d3a"/>
    <path d="M44 66 L60 112 L76 66 Q60 58 44 66Z" fill="#57a047"/>
    <rect x="52" y="82" width="16" height="18" rx="3" fill="#f2c14e"/>
    <circle cx="60" cy="46" r="17" fill="#f4c48d"/>
    <path d="M26 40 Q60 22 94 40 L90 46 Q60 34 30 46 Z" fill="#e8a33d"/>
    <path d="M44 36 Q46 16 60 15 Q74 16 76 36 Q60 30 44 36Z" fill="#f2c14e"/>
    <circle cx="60" cy="14" r="6" fill="#d64541"/>
    ${eye(53, 47, 3.4)}${eye(67, 47, 3.4)}
    <path d="M53 56 Q60 61 67 56" stroke="#8a5a33" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M40 74 Q24 84 18 96" stroke="#f4c48d" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M80 74 Q96 66 102 52" stroke="#f4c48d" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M96 30 L108 52 L94 56 L88 38Z" fill="#9fb6c3"/>
    <path d="M108 52 l6 10 M102 54 l4 11 M96 55 l1 11" stroke="#7ec8e3" stroke-width="3" stroke-linecap="round"/>`);
}

const ENEMY_ART = {
  aphid: () => svg(`
    <ellipse cx="60" cy="108" rx="30" ry="6" fill="#000" opacity="0.14"/>
    <path d="M34 84 l-16 14 M40 92 l-12 16 M86 84 l16 14 M80 92 l12 16" stroke="#4a7c2f" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="60" cy="72" rx="30" ry="34" fill="#7fbf3f"/>
    <ellipse cx="60" cy="80" rx="20" ry="24" fill="#a5d96a"/>
    <path d="M36 58 Q60 48 84 58 M34 74 Q60 64 86 74" stroke="#5d9430" stroke-width="5" fill="none"/>
    <circle cx="60" cy="36" r="17" fill="#8fca4c"/>
    <path d="M48 24 Q36 6 24 8 M72 24 Q84 6 96 8" stroke="#4a7c2f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="23" cy="8" r="5" fill="#d64541"/><circle cx="97" cy="8" r="5" fill="#d64541"/>
    ${angryEye(53, 35)}${angryEye(67, 35)}
    <path d="M52 47 Q60 43 68 47" stroke="#2b2118" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
  caterpillar: () => svg(`
    <ellipse cx="60" cy="108" rx="42" ry="6" fill="#000" opacity="0.14"/>
    <circle cx="28" cy="88" r="17" fill="#5da244"/><circle cx="50" cy="80" r="20" fill="#6fb455"/>
    <circle cx="74" cy="76" r="21" fill="#5da244"/><circle cx="94" cy="66" r="18" fill="#7fc465"/>
    <circle cx="28" cy="84" r="6" fill="#f2c14e"/><circle cx="50" cy="75" r="7" fill="#f2c14e"/><circle cx="74" cy="70" r="7" fill="#f2c14e"/>
    <path d="M88 50 Q84 34 72 30 M98 50 Q100 34 110 28" stroke="#3e7d3a" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${angryEye(90, 62)}${angryEye(103, 62)}
    <path d="M88 76 Q96 72 104 76" stroke="#2b2118" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M90 78 l3 7 3-7 M99 78 l3 7 3-7" fill="#fff"/>`),
  crow: () => svg(`
    <ellipse cx="60" cy="108" rx="30" ry="6" fill="#000" opacity="0.14"/>
    <path d="M52 100 l-4 10 M70 100 l4 10" stroke="#e8a33d" stroke-width="5" stroke-linecap="round"/>
    <path d="M30 78 Q14 96 8 112 Q30 106 42 92Z" fill="#2e3440"/>
    <ellipse cx="60" cy="72" rx="27" ry="32" fill="#3a4250" transform="rotate(-8 60 72)"/>
    <path d="M40 58 Q20 78 30 100 Q52 88 54 62Z" fill="#232833"/>
    <circle cx="74" cy="38" r="17" fill="#3a4250"/>
    <path d="M88 34 L114 42 L88 50Z" fill="#e8a33d"/>
    ${eye(78, 36, 4.5)}
    <path d="M68 28 l10-6" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/>
    <circle cx="52" cy="86" r="9" fill="#d64541"/><path d="M52 78 q2-6 8-7" stroke="#3e7d3a" stroke-width="3.5" fill="none"/>`),
  slug: () => svg(`
    <ellipse cx="60" cy="108" rx="44" ry="6" fill="#000" opacity="0.14"/>
    <path d="M14 104 Q10 78 40 72 Q44 44 72 42 Q104 44 106 78 Q108 100 96 104Z" fill="#8e6cc8"/>
    <path d="M24 96 Q60 86 98 96 L98 104 L24 104Z" fill="#b79ae0"/>
    <circle cx="44" cy="66" r="8" fill="#6d4fa3"/><circle cx="70" cy="56" r="6" fill="#6d4fa3"/><circle cx="86" cy="74" r="7" fill="#6d4fa3"/>
    <path d="M84 44 Q88 26 100 20 M70 42 Q66 24 54 18" stroke="#8e6cc8" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${eye(101, 19, 5)}${eye(53, 17, 5)}
    <path d="M76 84 Q86 90 96 84" stroke="#3d2a5e" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="52" r="4" fill="#c9b3ec"/><circle cx="58" cy="40" r="3" fill="#c9b3ec"/>`),
  beetle: () => svg(`
    <ellipse cx="60" cy="108" rx="36" ry="6" fill="#000" opacity="0.14"/>
    <path d="M30 80 l-18 12 M34 94 l-14 14 M90 80 l18 12 M86 94 l14 14" stroke="#4a3220" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="60" cy="70" rx="34" ry="38" fill="#7a4a21"/>
    <path d="M60 34 L60 106" stroke="#54300f" stroke-width="5"/>
    <path d="M30 56 Q60 46 90 56 M28 78 Q60 68 92 78" stroke="#96622e" stroke-width="6" fill="none"/>
    <circle cx="44" cy="66" r="6" fill="#54300f"/><circle cx="76" cy="66" r="6" fill="#54300f"/>
    <circle cx="60" cy="32" r="15" fill="#54300f"/>
    <path d="M60 20 Q58 4 44 2 M60 20 Q66 2 82 4" stroke="#4a3220" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${angryEye(54, 32)}${angryEye(66, 32)}`),
  wasp: () => svg(`
    <ellipse cx="60" cy="110" rx="26" ry="5" fill="#000" opacity="0.14"/>
    <ellipse cx="34" cy="42" rx="24" ry="11" fill="#cfe8f5" opacity="0.85" transform="rotate(-28 34 42)"/>
    <ellipse cx="88" cy="42" rx="24" ry="11" fill="#cfe8f5" opacity="0.85" transform="rotate(28 88 42)"/>
    <ellipse cx="60" cy="76" rx="24" ry="32" fill="#f2c14e"/>
    <path d="M38 62 Q60 54 82 62 L82 74 Q60 66 38 74Z M40 86 Q60 79 80 86 L76 98 Q60 92 44 98Z" fill="#2b2118"/>
    <path d="M60 106 l-5 12 10 0Z" fill="#2b2118"/>
    <circle cx="60" cy="40" r="16" fill="#f2c14e"/>
    <path d="M46 32 Q60 24 74 32 L74 40 Q60 33 46 40Z" fill="#2b2118"/>
    ${angryEye(53, 42)}${angryEye(67, 42)}
    <path d="M52 27 l-6-12 M68 27 l6-12" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/>`),
  mole: () => svg(`
    <ellipse cx="60" cy="108" rx="38" ry="6" fill="#000" opacity="0.16"/>
    <path d="M18 108 Q22 84 44 82 L76 82 Q98 84 102 108Z" fill="#8a5a33"/>
    <ellipse cx="60" cy="72" rx="30" ry="34" fill="#6b5a4e"/>
    <ellipse cx="60" cy="84" rx="19" ry="22" fill="#9a8878"/>
    <path d="M30 78 Q12 74 8 58 L24 56 Q30 66 36 70Z M90 78 Q108 74 112 58 L96 56 Q90 66 84 70Z" fill="#e8b4b8"/>
    <circle cx="60" cy="48" r="18" fill="#6b5a4e"/>
    <ellipse cx="60" cy="58" rx="10" ry="7" fill="#e8b4b8"/>
    <circle cx="56" cy="57" r="2.4" fill="#8a4a52"/><circle cx="64" cy="57" r="2.4" fill="#8a4a52"/>
    ${eye(51, 44, 3.2)}${eye(69, 44, 3.2)}
    <path d="M55 66 h10 l-2 8 h-6Z" fill="#fff"/>`),
  sprite: () => svg(`
    <ellipse cx="60" cy="110" rx="24" ry="5" fill="#000" opacity="0.12"/>
    <path d="M60 8 L68 34 L94 22 L76 44 L102 46 L78 58 L96 76 L70 70 L76 98 L60 78 L44 98 L50 70 L24 76 L42 58 L18 46 L44 44 L26 22 L52 34Z" fill="#bfe3f2"/>
    <circle cx="60" cy="54" r="21" fill="#e8f6fc"/>
    ${angryEye(52, 52)}${angryEye(68, 52)}
    <path d="M52 66 Q60 61 68 66" stroke="#3a6a8a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="62" r="4" fill="#a8d4ea"/><circle cx="76" cy="62" r="4" fill="#a8d4ea"/>`),
  mildew: () => svg(`
    <ellipse cx="60" cy="108" rx="40" ry="6" fill="#000" opacity="0.14"/>
    <path d="M34 106 Q26 66 44 50 Q40 26 60 22 Q80 26 76 50 Q94 66 86 106Z" fill="#9aa88f"/>
    <circle cx="44" cy="58" r="11" fill="#b7c4a8"/><circle cx="74" cy="48" r="9" fill="#b7c4a8"/>
    <circle cx="62" cy="78" r="13" fill="#aebba0"/><circle cx="40" cy="88" r="8" fill="#8b9a7d"/>
    <circle cx="82" cy="86" r="7" fill="#8b9a7d"/><circle cx="58" cy="34" r="6" fill="#cdd8bf"/>
    ${eye(52, 52, 4)}${eye(68, 52, 4)}
    <ellipse cx="60" cy="66" rx="7" ry="9" fill="#55634c"/>
    <circle cx="30" cy="34" r="4" fill="#cdd8bf"/><circle cx="92" cy="30" r="5" fill="#cdd8bf"/><circle cx="100" cy="58" r="3.5" fill="#cdd8bf"/>`),
  scarecrow: () => svg(`
    <ellipse cx="60" cy="112" rx="32" ry="6" fill="#000" opacity="0.15"/>
    <rect x="56" y="44" width="8" height="68" fill="#7a4a21"/>
    <path d="M14 62 L106 54 L104 66 L16 74Z" fill="#a9743a"/>
    <path d="M38 112 L44 64 L76 64 L82 112 L66 112 L60 84 L54 112Z" fill="#5b7fa6"/>
    <path d="M40 66 L80 66 L84 92 L36 92Z" fill="#c8553d"/>
    <path d="M44 92 l-4 12 M76 92 l4 12 M18 72 l-6 10 M102 64 l6 10" stroke="#e8c96a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="60" cy="40" r="19" fill="#e8c96a"/>
    <path d="M30 32 Q60 18 90 32 L86 38 Q60 28 34 38Z" fill="#8a5a33"/>
    <path d="M46 30 Q48 12 60 12 Q72 12 74 30 Q60 24 46 30Z" fill="#a9743a"/>
    <path d="M48 40 l8 8 M56 40 l-8 8 M64 40 l8 8 M72 40 l-8 8" stroke="#2b2118" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M48 56 Q60 62 72 56" stroke="#2b2118" stroke-width="3.5" fill="none"/>
    <path d="M52 54 v6 M60 56 v6 M68 54 v6" stroke="#2b2118" stroke-width="3"/>`),
  winterroot: () => svg(`
    <ellipse cx="60" cy="112" rx="46" ry="6" fill="#000" opacity="0.16"/>
    <path d="M42 66 Q22 58 12 38 M78 66 Q98 58 108 38" stroke="#5a4632" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M12 38 l-6-14 M12 38 l8-12 M108 38 l6-14 M108 38 l-8-12" stroke="#5a4632" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="6" cy="22" r="6" fill="#dff2fa"/><circle cx="114" cy="22" r="6" fill="#dff2fa"/>
    <path d="M34 112 L40 44 Q60 32 80 44 L86 112 Q60 103 34 112Z" fill="#6e563c"/>
    <path d="M46 78 Q49 94 46 108 M74 78 Q71 94 74 108" stroke="#543f2a" stroke-width="4" fill="none"/>
    <path d="M40 44 Q34 22 18 14 M80 44 Q86 22 102 14 M60 38 Q60 16 48 6 M60 38 Q62 14 74 6" stroke="#5a4632" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="16" cy="13" r="6" fill="#dff2fa"/><circle cx="104" cy="13" r="6" fill="#dff2fa"/>
    <circle cx="47" cy="6" r="5" fill="#dff2fa"/><circle cx="75" cy="6" r="5" fill="#dff2fa"/>
    <path d="M42 46 Q60 36 78 46 L74 56 Q60 48 46 56Z" fill="#dff2fa"/>
    <circle cx="51" cy="60" r="4.5" fill="#9fd8f2"/><circle cx="69" cy="60" r="4.5" fill="#9fd8f2"/>
    <path d="M43 52 l13 5 M77 52 l-13 5" stroke="#3d2c1c" stroke-width="4" stroke-linecap="round"/>
    <path d="M48 78 Q60 71 72 78 L67 92 L60 82 L53 92Z" fill="#3d2c1c"/>
    <path d="M38 112 l-15 4 M82 112 l15 4 M53 112 l-6 5 M67 112 l6 5" stroke="#5a4632" stroke-width="6" stroke-linecap="round"/>`),
};

export function enemyArt(kind) {
  return (ENEMY_ART[kind] || ENEMY_ART.aphid)();
}

// Small fruit/tool motif printed on each card face.
const MOTIFS = {
  apple: '<circle cx="30" cy="38" r="17" fill="#d64541"/><path d="M30 22 q1-8 8-10" stroke="#7a4a21" stroke-width="4" fill="none"/><path d="M38 14 q10-4 13 4 q-9 5-13-4Z" fill="#57a047"/><ellipse cx="23" cy="31" rx="5" ry="8" fill="#fff" opacity="0.35"/>',
  pear: '<path d="M30 12 q6 10 12 16 q8 8 4 18 q-4 11-16 11 q-12 0-16-11 q-4-10 4-18 q6-6 12-16Z" fill="#a5c93f"/><path d="M30 12 q1-6 6-8" stroke="#7a4a21" stroke-width="4" fill="none"/>',
  plum: '<circle cx="30" cy="34" r="18" fill="#7b4a9e"/><path d="M30 18 q2-8 9-9" stroke="#7a4a21" stroke-width="4" fill="none"/><path d="M24 22 q-4 14 2 26" stroke="#5e3580" stroke-width="4" fill="none"/><ellipse cx="22" cy="27" rx="4" ry="7" fill="#fff" opacity="0.3"/>',
  thorn: '<path d="M14 52 Q30 30 30 8 Q30 30 46 52 Q30 42 14 52Z" fill="#3e7d3a"/><path d="M30 8 L24 30 M30 8 L36 30" stroke="#2c5c29" stroke-width="3"/>',
  bee: '<ellipse cx="30" cy="36" rx="15" ry="18" fill="#f2c14e"/><path d="M17 30 Q30 25 43 30 L43 38 Q30 33 17 38Z M19 46 Q30 42 41 46 L38 52 Q30 49 22 52Z" fill="#2b2118"/><ellipse cx="16" cy="18" rx="12" ry="6" fill="#cfe8f5" transform="rotate(-24 16 18)"/><ellipse cx="44" cy="18" rx="12" ry="6" fill="#cfe8f5" transform="rotate(24 44 18)"/>',
  sun: '<circle cx="30" cy="30" r="14" fill="#f2c14e"/><path d="M30 4 v8 M30 48 v8 M4 30 h8 M48 30 h8 M12 12 l6 6 M42 42 l6 6 M48 12 l-6 6 M18 42 l-6 6" stroke="#e8a33d" stroke-width="5" stroke-linecap="round"/>',
  leaf: '<path d="M12 48 Q10 16 48 10 Q50 46 16 50 Q30 34 44 18 Q28 36 12 48Z" fill="#57a047"/>',
  root: '<path d="M30 6 v14 M30 20 Q18 30 12 50 M30 20 Q30 36 28 54 M30 20 Q42 30 48 50" stroke="#8a5a33" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M18 14 Q30 4 42 14 Q30 20 18 14Z" fill="#57a047"/>',
  blossom: '<circle cx="30" cy="16" r="10" fill="#f4a9c0"/><circle cx="15" cy="28" r="10" fill="#f4a9c0"/><circle cx="45" cy="28" r="10" fill="#f4a9c0"/><circle cx="21" cy="44" r="10" fill="#f7bdd0"/><circle cx="39" cy="44" r="10" fill="#f7bdd0"/><circle cx="30" cy="31" r="8" fill="#f2c14e"/>',
  sap: '<path d="M30 6 Q48 30 48 40 a18 15 0 1 1 -36 0 Q12 30 30 6Z" fill="#e8a33d"/><ellipse cx="22" cy="38" rx="4" ry="7" fill="#fff" opacity="0.4"/>',
  dew: '<path d="M30 6 Q48 30 48 40 a18 15 0 1 1 -36 0 Q12 30 30 6Z" fill="#7ec8e3"/><ellipse cx="22" cy="38" rx="4" ry="7" fill="#fff" opacity="0.5"/>',
  pip: '<ellipse cx="30" cy="32" rx="11" ry="17" fill="#7a4a21" transform="rotate(14 30 32)"/><ellipse cx="26" cy="24" rx="3" ry="6" fill="#fff" opacity="0.3" transform="rotate(14 26 24)"/>',
  wasp: '<ellipse cx="30" cy="36" rx="14" ry="18" fill="#f2c14e"/><path d="M18 30 Q30 25 42 30 L42 38 Q30 33 18 38Z" fill="#2b2118"/><path d="M30 52 l-4 8 8 0Z" fill="#2b2118"/><ellipse cx="15" cy="17" rx="11" ry="5" fill="#cfe8f5" transform="rotate(-24 15 17)"/><ellipse cx="45" cy="17" rx="11" ry="5" fill="#cfe8f5" transform="rotate(24 45 17)"/>',
  rot: '<circle cx="30" cy="36" r="17" fill="#9aa88f"/><circle cx="22" cy="28" r="6" fill="#b7c4a8"/><circle cx="38" cy="42" r="7" fill="#7d8f70"/><path d="M30 20 q1-7 7-9" stroke="#55634c" stroke-width="4" fill="none"/>',
  nut: '<ellipse cx="30" cy="38" rx="14" ry="17" fill="#c98d4b"/><path d="M16 30 Q30 20 44 30 L42 38 Q30 31 18 38Z" fill="#8a5a33"/><path d="M30 20 v-8" stroke="#7a4a21" stroke-width="4"/>',
  knife: '<path d="M14 50 L40 14 Q48 6 46 16 Q42 34 24 50Z" fill="#c9d6de"/><path d="M14 50 L8 56" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/><circle cx="34" cy="34" r="7" fill="#d64541"/>',
  shears: '<circle cx="16" cy="46" r="7" fill="none" stroke="#8a5a33" stroke-width="5"/><circle cx="44" cy="46" r="7" fill="none" stroke="#8a5a33" stroke-width="5"/><path d="M20 40 L44 10 M40 40 L16 10" stroke="#9fb6c3" stroke-width="6" stroke-linecap="round"/>',
  barrel: '<path d="M14 14 h32 l-3 38 h-26Z" fill="#a9743a"/><path d="M13 26 h34 M15 40 h30" stroke="#7a4a21" stroke-width="4"/><ellipse cx="30" cy="14" rx="16" ry="4" fill="#d64541"/>',
  flail: '<path d="M14 52 L34 26" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M34 26 q10-12 16-16" stroke="#9fb6c3" stroke-width="4" fill="none" stroke-dasharray="4 4"/><rect x="42" y="4" width="12" height="20" rx="4" fill="#7a4a21" transform="rotate(24 48 14)"/>',
  scythe: '<path d="M16 54 L34 18" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M34 18 Q52 8 56 22 Q42 20 34 26Z" fill="#c9d6de"/>',
  branch: '<path d="M10 50 Q28 34 44 14" stroke="#7a4a21" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M28 34 Q22 20 10 18 Q16 34 28 34Z M38 22 Q40 8 52 6 Q50 22 38 22Z" fill="#57a047"/>',
  wall: '<rect x="8" y="18" width="44" height="34" rx="3" fill="#b0a696"/><path d="M8 30 h44 M8 42 h44 M22 18 v12 M38 18 v12 M30 30 v12 M22 42 v10 M38 42 v10" stroke="#8a7f6e" stroke-width="3.5"/>',
  glass: '<path d="M12 52 V28 Q30 8 48 28 V52Z" fill="#cfe8f5" opacity="0.8"/><path d="M30 14 v38 M12 34 h36" stroke="#8fb8cc" stroke-width="3.5"/><path d="M24 52 q0-12 6-16 q6 4 6 16Z" fill="#57a047"/>',
  cup: '<path d="M14 20 h28 l-3 26 h-22Z" fill="#fff" stroke="#c9b896" stroke-width="3"/><path d="M42 26 q10 2 6 10 q-3 6-9 4" fill="none" stroke="#c9b896" stroke-width="4"/><path d="M22 12 q3-5 0-9 M32 12 q3-5 0-9" stroke="#b7c4a8" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  rack: '<path d="M10 22 h40 M10 42 h40 M14 14 v38 M46 14 v38" stroke="#a9743a" stroke-width="5" stroke-linecap="round"/><circle cx="22" cy="15" r="7" fill="#d64541"/><circle cx="38" cy="15" r="7" fill="#a5c93f"/><circle cx="30" cy="35" r="7" fill="#7b4a9e"/>',
  splice: '<path d="M16 54 Q16 30 30 30 Q44 30 44 10" stroke="#57a047" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44 54 Q44 38 34 34" stroke="#e8a33d" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="44" cy="10" r="7" fill="#d64541"/>',
};

export function fruitMotif(fruit) {
  return svg(MOTIFS[fruit] || MOTIFS.apple, '0 0 60 60');
}
