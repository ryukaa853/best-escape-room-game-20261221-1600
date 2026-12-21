// room-art.js — the whole conservatory as one hand-built SVG frame:
// arched rainy window, moon chart, stopped clock, growth tapestry, fern,
// glass cabinet, desk, winch with hanging basket, and the three-lock door.
// Every clickable thing is a .hotspot group with a data-action for main.js.

const starField = () => {
  let out = "";
  let seed = 7429;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 90; i++) {
    const x = 322 + rnd() * 216, y = 66 + rnd() * 270, r = 0.8 + rnd() * 1.9;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffeec2" opacity="${(0.35 + rnd() * 0.65).toFixed(2)}"/>`;
  }
  return out;
};

const rainStreaks = () => {
  let out = "";
  for (let i = 0; i < 46; i++) {
    const x = 326 + ((i * 53) % 208), y = 74 + ((i * 97) % 250);
    out += `<line x1="${x}" y1="${y}" x2="${x - 5}" y2="${y + 17}" stroke="#bfe6ff" stroke-width="1.6" opacity="0.4" stroke-linecap="round"/>`;
  }
  return out;
};

const fernLeaves = (cx, cy, scale, tone) => {
  let out = "";
  for (let i = 0; i < 11; i++) {
    const a = -160 + i * 15, rad = (a * Math.PI) / 180;
    const len = (86 + (i % 4) * 17) * scale;
    const x2 = cx + Math.cos(rad) * len, y2 = cy + Math.sin(rad) * len * 0.82;
    const mx = cx + Math.cos(rad) * len * 0.55, my = cy + Math.sin(rad) * len * 0.62 - 16 * scale;
    out += `<path d="M${cx} ${cy} Q${mx.toFixed(0)} ${my.toFixed(0)} ${x2.toFixed(0)} ${y2.toFixed(0)}" fill="none" stroke="${tone}" stroke-width="${(5.5 * scale).toFixed(1)}" stroke-linecap="round"/>`;
    for (let j = 1; j <= 4; j++) {
      const t = j / 5, lx = cx + (x2 - cx) * t, ly = cy + (y2 - cy) * t - 8 * scale * t;
      out += `<ellipse cx="${lx.toFixed(0)}" cy="${ly.toFixed(0)}" rx="${(13 * scale).toFixed(0)}" ry="${(4.6 * scale).toFixed(1)}" fill="${tone}" opacity="0.85" transform="rotate(${a + 38} ${lx.toFixed(0)} ${ly.toFixed(0)})"/>`;
    }
  }
  return out;
};

const bookRow = (x, y, n) => {
  const tones = ["#8c3b2e", "#2e5e6b", "#c9a24d", "#4a6b35", "#6b3a5e", "#a9602c", "#33526e"];
  let out = "", bx = x;
  for (let i = 0; i < n; i++) {
    const w = 13 + (i % 3) * 4, h = 44 + (i % 4) * 7;
    out += `<rect x="${bx}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${tones[i % tones.length]}" stroke="#00000055"/>` +
      `<rect x="${bx + 2}" y="${y - h + 7}" width="${w - 4}" height="3" fill="#ffe9b0aa"/>`;
    bx += w + 3;
  }
  return out;
};

const plaque = (x, y, text) =>
  `<g class="plaque"><rect x="${x - text.length * 4.6 - 8}" y="${y - 13}" width="${text.length * 9.2 + 16}" height="21" rx="10" fill="#08181bd9" stroke="#c9a24d"/>` +
  `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="12.5" letter-spacing="1.6" fill="#ffe9b0" font-family="Georgia,serif">${text}</text></g>`;

const moth = (x, y, cls) =>
  `<g class="moth ${cls}"><ellipse cx="${x - 7}" cy="${y}" rx="8" ry="4.6" fill="#f6d98a" opacity=".92" transform="rotate(-32 ${x - 7} ${y})"/>` +
  `<ellipse cx="${x + 7}" cy="${y}" rx="8" ry="4.6" fill="#f6d98a" opacity=".92" transform="rotate(32 ${x + 7} ${y})"/>` +
  `<ellipse cx="${x}" cy="${y + 1}" rx="2.6" ry="6" fill="#7a5a24"/><circle cx="${x}" cy="${y - 5}" r="2.4" fill="#7a5a24"/></g>`;

const moonPhases = () => {
  let out = "";
  for (let i = 0; i < 9; i++) {
    const x = 58 + (i % 3) * 34, y = 104 + Math.floor(i / 3) * 34;
    const lit = [0.12, 0.35, 0.62, 0.85, 1, 0.85, 0.62, 0.35, 0.12][i];
    out += `<circle cx="${x}" cy="${y}" r="12.5" fill="#10262e" stroke="#c9a24d" stroke-width="1.4"/>` +
      `<ellipse cx="${x}" cy="${y}" rx="${(12.5 * lit).toFixed(1)}" ry="12.5" fill="#ffe9b0"/>`;
  }
  return out;
};

const lockPlate = (id, y, num, name, inner) => `
  <g class="lock-plate" id="plate-${id}">
    <rect x="752" y="${y}" width="132" height="82" rx="12" fill="#241a0e" stroke="#c9a24d" stroke-width="2.4"/>
    <rect x="758" y="${y + 6}" width="120" height="70" rx="9" fill="#33240f" stroke="#00000066"/>
    <circle class="status-light" cx="868" cy="${y + 17}" r="7" stroke="#000a" stroke-width="1.6"/>
    <text x="766" y="${y + 22}" font-size="13" letter-spacing="1.4" fill="#ffd97a" font-family="Georgia,serif" font-weight="bold">LOCK ${num}</text>
    <text x="766" y="${y + 39}" font-size="12.5" letter-spacing="1.2" fill="#f3e9d2" font-family="Georgia,serif">${name}</text>
    ${inner}
  </g>`;

export function roomSvg() {
  return `
<svg viewBox="0 0 920 570" preserveAspectRatio="xMidYMid slice" role="img"
     aria-label="A moonlit conservatory: fern, glass cabinet, desk, winch and a door with three locks">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1d4a46"/><stop offset=".62" stop-color="#14332f"/><stop offset="1" stop-color="#0d2624"/>
    </linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a3d22"/><stop offset="1" stop-color="#2e1d0f"/>
    </linearGradient>
    <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1e3d"/><stop offset=".7" stop-color="#123a55"/><stop offset="1" stop-color="#1a4a4a"/>
    </linearGradient>
    <radialGradient id="lampGlow"><stop offset="0" stop-color="#ffd97a" stop-opacity=".85"/>
      <stop offset=".45" stop-color="#ffb84d" stop-opacity=".32"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient>
    <linearGradient id="doorWood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#6b4423"/><stop offset=".5" stop-color="#7d5128"/><stop offset="1" stop-color="#54331a"/>
    </linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f2cd72"/><stop offset="1" stop-color="#a9761f"/>
    </linearGradient>
    <clipPath id="windowClip"><path d="M322 362 L322 168 Q322 58 432 58 Q542 58 542 168 L542 362 Z"/></clipPath>
  </defs>

  <rect width="920" height="570" fill="url(#wall)"/>
  ${Array.from({ length: 12 }, (_, i) => `<rect x="${i * 78}" y="0" width="3" height="438" fill="#00000022"/>`).join("")}
  <rect y="424" width="920" height="14" fill="#0a1f1d"/>
  <rect y="438" width="920" height="132" fill="url(#floor)"/>
  ${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 118 - 40}" y1="438" x2="${i * 118 - 96}" y2="570" stroke="#00000055" stroke-width="3"/>`).join("")}
  <line x1="0" y1="472" x2="920" y2="472" stroke="#00000044" stroke-width="3"/>
  <line x1="0" y1="516" x2="920" y2="516" stroke="#00000044" stroke-width="3"/>
  <ellipse cx="452" cy="516" rx="252" ry="40" fill="#6e2f2b"/>
  <ellipse cx="452" cy="516" rx="224" ry="32" fill="none" stroke="#c9a24d" stroke-width="3"/>
  <ellipse cx="452" cy="516" rx="150" ry="19" fill="none" stroke="#e8c97a" stroke-width="2" stroke-dasharray="10 7"/>

  <!-- arched window: moon, stars, rain, rooftops -->
  <path d="M310 372 L310 168 Q310 44 432 44 Q554 44 554 168 L554 372 Z" fill="#2b1c0e"/>
  <g clip-path="url(#windowClip)">
    <rect x="322" y="52" width="220" height="314" fill="url(#night)"/>
    ${starField()}
    <circle cx="478" cy="118" r="34" fill="#ffeec2"/>
    <circle cx="478" cy="118" r="46" fill="url(#lampGlow)"/>
    <circle cx="466" cy="108" r="6" fill="#e8d5a0"/><circle cx="490" cy="130" r="4.4" fill="#e8d5a0"/>
    <path d="M322 330 L372 292 L414 322 L452 286 L500 324 L542 296 L542 366 L322 366 Z" fill="#081826"/>
    ${rainStreaks()}
    ${fernLeaves(352, 368, 0.72, "#0d2b22")}${fernLeaves(522, 368, 0.66, "#0d2b22")}
  </g>
  <path d="M322 362 L322 168 Q322 58 432 58 Q542 58 542 168 L542 362" fill="none" stroke="#c9a24d" stroke-width="3"/>
  <line x1="432" y1="58" x2="432" y2="362" stroke="#2b1c0e" stroke-width="9"/>
  <line x1="322" y1="208" x2="542" y2="208" stroke="#2b1c0e" stroke-width="9"/>
  <path d="M322 132 Q432 96 542 132" fill="none" stroke="#2b1c0e" stroke-width="8"/>
  <rect x="300" y="362" width="264" height="14" rx="4" fill="#3a2812"/>

  <!-- hanging lamps + moths -->
  ${[120, 432, 668].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="46" stroke="#000a" stroke-width="3"/>
    <circle class="lamp-glow" cx="${x}" cy="66" r="58" fill="url(#lampGlow)"/>
    <path d="M${x - 24} 62 L${x} 38 L${x + 24} 62 Z" fill="#274b43" stroke="#c9a24d" stroke-width="2"/>
    <circle cx="${x}" cy="66" r="9" fill="#ffe9b0"/>`).join("")}
  ${moth(158, 84, "")}${moth(398, 92, "slow")}${moth(472, 76, "")}${moth(706, 96, "slow")}

  <!-- moon chart: the clue in plain sight -->
  <g class="hotspot" data-action="moonchart" data-tip="Moon chart — count the moons">
    <rect class="hit" x="30" y="62" width="124" height="166" rx="10"/>
    <rect x="36" y="68" width="112" height="154" rx="7" fill="#f0e2bc" stroke="#6b4423" stroke-width="5"/>
    <text x="92" y="90" text-anchor="middle" font-size="14.5" letter-spacing="2" fill="#4a3418" font-family="Georgia,serif" font-weight="bold">9 MOONS</text>
    ${moonPhases()}
    ${plaque(92, 240, "MOON CHART")}
  </g>

  <!-- stopped clock 7:42 -->
  <g class="hotspot" data-action="clock" data-tip="Wall clock — stopped at 7:42">
    <rect class="hit" x="168" y="66" width="92" height="104" rx="46"/>
    <circle cx="214" cy="118" r="45" fill="#f6ecd4" stroke="#6b4423" stroke-width="7"/>
    <circle cx="214" cy="118" r="37" fill="none" stroke="#c9a24d" stroke-width="1.6"/>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return `<line x1="${214 + Math.sin(a) * 31}" y1="${118 - Math.cos(a) * 31}" x2="${214 + Math.sin(a) * 36}" y2="${118 - Math.cos(a) * 36}" stroke="#4a3418" stroke-width="2.6"/>`;
    }).join("")}
    <line x1="214" y1="118" x2="196" y2="133" stroke="#33240f" stroke-width="5.4" stroke-linecap="round"/>
    <line x1="214" y1="118" x2="183" y2="128" stroke="#33240f" stroke-width="3.8" stroke-linecap="round"/>
    <circle cx="214" cy="118" r="4.6" fill="#a9761f"/>
    <text x="214" y="184" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffe9b0" font-family="Georgia,serif">7:42</text>
  </g>

  <!-- growth tapestry: SEED SPROUT BLOOM -->
  <g class="hotspot" data-action="tapestry" data-tip="Tapestry — how a plant grows">
    <rect class="hit" x="560" y="62" width="158" height="140" rx="10"/>
    <rect x="566" y="68" width="146" height="128" rx="7" fill="#274b43" stroke="#c9a24d" stroke-width="3"/>
    <text x="639" y="90" text-anchor="middle" font-size="13" letter-spacing="2" fill="#ffe9b0" font-family="Georgia,serif">HOW IT GROWS</text>
    <text x="596" y="132" text-anchor="middle" font-size="31">🌰</text>
    <text x="639" y="132" text-anchor="middle" font-size="31">🌱</text>
    <text x="684" y="132" text-anchor="middle" font-size="31">🌸</text>
    <text x="596" y="156" text-anchor="middle" font-size="10.5" letter-spacing="0" fill="#bfe3cf" font-family="Georgia,serif">SEED</text>
    <text x="639" y="156" text-anchor="middle" font-size="10.5" letter-spacing="0" fill="#bfe3cf" font-family="Georgia,serif">SPROUT</text>
    <text x="684" y="156" text-anchor="middle" font-size="10.5" letter-spacing="0" fill="#bfe3cf" font-family="Georgia,serif">BLOOM</text>
    <text x="617" y="128" font-size="17" fill="#ffd97a">→</text><text x="660" y="128" font-size="17" fill="#ffd97a">→</text>
    ${plaque(639, 214, "TAPESTRY")}
  </g>

  <!-- glass cabinet with oil can + crank inside -->
  <g class="hotspot" data-action="cabinet" data-tip="Glass cabinet — locked">
    <rect class="hit" x="162" y="224" width="140" height="232" rx="10"/>
    <rect x="172" y="234" width="120" height="214" rx="8" fill="#3a2812" stroke="#c9a24d" stroke-width="2.4"/>
    <rect x="182" y="246" width="100" height="150" fill="#17352f"/>
    <g id="cabinet-items">
      <text x="208" y="316" text-anchor="middle" font-size="42">🫗</text>
      <text x="256" y="316" text-anchor="middle" font-size="40">⚙️</text>
      <text x="208" y="340" text-anchor="middle" font-size="11" fill="#bfe3cf" font-family="Georgia,serif">OIL</text>
      <text x="256" y="340" text-anchor="middle" font-size="11" fill="#bfe3cf" font-family="Georgia,serif">CRANK</text>
      <rect x="188" y="356" width="88" height="30" rx="3" fill="#f0e2bc" transform="rotate(-3 232 371)"/>
      <text x="232" y="376" text-anchor="middle" font-size="12.5" fill="#4a3418" font-family="Georgia,serif" transform="rotate(-3 232 371)">gardener's note</text>
    </g>
    <g id="cabinet-door">
      <rect x="182" y="246" width="100" height="150" fill="#bfe6ff2e" stroke="#8a6a2f" stroke-width="4"/>
      <line x1="232" y1="246" x2="232" y2="396" stroke="#8a6a2f" stroke-width="3"/>
      <path d="M196 384 L252 258" stroke="#ffffff38" stroke-width="11" stroke-linecap="round"/>
      <circle cx="272" cy="324" r="6" fill="url(#brass)" stroke="#0008"/>
    </g>
    <g id="cabinet-lock">
      <path d="M222 402 v-9 a10 10 0 0 1 20 0 v9" fill="none" stroke="#d9d9d9" stroke-width="5"/>
      <rect x="216" y="402" width="32" height="27" rx="5" fill="url(#brass)" stroke="#0008"/>
      <circle cx="232" cy="414" r="4" fill="#33240f"/>
    </g>
    ${bookRow(186, 442, 5)}
    ${plaque(232, 468, "GLASS CABINET")}
  </g>

  <!-- fern with the brass key in its soil -->
  <g class="hotspot" data-action="fern" data-tip="Fern — something glints in the soil">
    <rect class="hit" x="16" y="300" width="150" height="218" rx="12"/>
    ${fernLeaves(92, 428, 1.12, "#2e7d4f")}
    ${fernLeaves(92, 434, 0.86, "#43a35f")}
    <path d="M48 430 L136 430 L126 502 L58 502 Z" fill="#a9602c" stroke="#6e3c17" stroke-width="3"/>
    <rect x="42" y="420" width="100" height="18" rx="5" fill="#c97a3d" stroke="#6e3c17" stroke-width="2.4"/>
    <ellipse cx="92" cy="424" rx="42" ry="7" fill="#33240f"/>
    <g id="fern-key">
      <circle cx="118" cy="416" r="8" fill="none" stroke="#f2cd72" stroke-width="4.4"/>
      <line x1="124" y1="421" x2="140" y2="433" stroke="#f2cd72" stroke-width="4.4" stroke-linecap="round"/>
      <path class="glint" d="M112 402 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#fff3c4"/>
    </g>
    ${plaque(92, 528, "FERN")}
  </g>

  <!-- desk: lamp, books, seed packets -->
  <g class="hotspot" data-action="desk" data-tip="Desk — seed packets and old books">
    <rect class="hit" x="306" y="368" width="248" height="146" rx="10"/>
    <circle class="lamp-glow" cx="352" cy="404" r="66" fill="url(#lampGlow)"/>
    <rect x="318" y="442" width="226" height="15" rx="4" fill="#54331a"/>
    <rect x="330" y="457" width="15" height="52" fill="#3a2812"/><rect x="516" y="457" width="15" height="52" fill="#3a2812"/>
    <rect x="388" y="457" width="86" height="34" rx="4" fill="#6b4423" stroke="#c9a24d" stroke-width="1.6"/>
    <circle cx="431" cy="474" r="5" fill="url(#brass)"/>
    <path d="M352 442 L352 414" stroke="#33240f" stroke-width="5"/>
    <path d="M330 416 L352 392 L374 416 Z" fill="#2e7d4f" stroke="#c9a24d" stroke-width="2"/>
    <circle cx="352" cy="412" r="7" fill="#ffe9b0"/>
    ${bookRow(452, 442, 5)}
    ${[392, 420].map((x, i) => `<g transform="rotate(${i ? 7 : -6} ${x} 428)"><rect x="${x - 15}" y="408" width="30" height="34" rx="3" fill="${i ? "#c9a24d" : "#8c3b2e"}"/>
      <text x="${x}" y="432" text-anchor="middle" font-size="17">${i ? "🌸" : "🌱"}</text></g>`).join("")}
    <rect x="322" y="428" width="52" height="13" rx="3" fill="#f0e2bc" transform="rotate(-4 348 434)"/>
    ${plaque(431, 534, "DESK")}
  </g>

  <!-- winch + hanging basket with the silver key -->
  <g class="hotspot" data-action="winch" data-tip="Winch — a basket hangs out of reach">
    <rect class="hit" x="566" y="196" width="158" height="322" rx="12"/>
    <rect x="592" y="238" width="13" height="272" fill="#3a2812"/>
    <rect x="690" y="238" width="13" height="272" fill="#3a2812"/>
    <rect x="580" y="226" width="136" height="17" rx="6" fill="#54331a" stroke="#c9a24d" stroke-width="1.6"/>
    <circle cx="648" cy="262" r="21" fill="#6b4423" stroke="#c9a24d" stroke-width="3"/>
    <circle cx="648" cy="262" r="8" fill="#241a0e" stroke="#f2cd72" stroke-width="2.4"/>
    <text x="648" y="267" text-anchor="middle" font-size="12" fill="#ffd97a" font-family="Georgia,serif">✛</text>
    <g id="basket">
      <line x1="648" y1="262" x2="648" y2="318" stroke="#d9c9a0" stroke-width="3.4" stroke-dasharray="6 4"/>
      <path d="M606 318 L690 318 L676 366 L620 366 Z" fill="#8a5a2b" stroke="#54331a" stroke-width="3"/>
      ${[330, 344, 358].map((y) => `<line x1="610" y1="${y}" x2="686" y2="${y}" stroke="#54331a" stroke-width="2.4"/>`).join("")}
      ${fernLeaves(648, 322, 0.42, "#43a35f")}
      <g id="basket-key">
        <circle cx="648" cy="306" r="9" fill="none" stroke="#e8eef2" stroke-width="5"/>
        <line x1="648" y1="314" x2="648" y2="334" stroke="#e8eef2" stroke-width="5" stroke-linecap="round"/>
        <path class="glint" d="M666 292 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" fill="#ffffff"/>
      </g>
    </g>
    ${plaque(648, 534, "WINCH + BASKET")}
  </g>

  <!-- the door with its three locks -->
  <g class="hotspot" data-action="door" data-tip="The door — three locks">
    <rect class="hit" x="730" y="56" width="178" height="462" rx="16"/>
    <path d="M742 512 L742 150 Q742 66 820 66 Q898 66 898 150 L898 512 Z" fill="url(#doorWood)" stroke="#2b1c0e" stroke-width="6"/>
    ${[776, 806, 836, 866].map((x) => `<line x1="${x}" y1="96" x2="${x}" y2="508" stroke="#00000040" stroke-width="3"/>`).join("")}
    <path d="M758 168 Q820 112 882 168 L882 214 L758 214 Z" fill="#123a55" stroke="#c9a24d" stroke-width="2.6"/>
    <circle cx="852" cy="146" r="13" fill="#ffeec2"/>
    ${starField().slice(0, 420).replaceAll('cx="', 'cx="').split("circle").slice(0, 1).join("")}
    <text x="820" y="202" text-anchor="middle" font-size="11" letter-spacing="1.2" fill="#bfe6ff" font-family="Georgia,serif">TO THE DAWN →</text>
    <g class="chain" id="chain-top"><path d="M744 246 Q820 268 896 246" fill="none" stroke="#9aa7ad" stroke-width="7" stroke-dasharray="13 8" stroke-linecap="round"/></g>
    <g class="chain" id="chain-mid"><path d="M744 348 Q820 370 896 348" fill="none" stroke="#9aa7ad" stroke-width="7" stroke-dasharray="13 8" stroke-linecap="round"/></g>
    <g class="chain" id="chain-low"><path d="M744 450 Q820 472 896 450" fill="none" stroke="#9aa7ad" stroke-width="7" stroke-dasharray="13 8" stroke-linecap="round"/></g>
  </g>

  <g class="hotspot" data-action="padlock" data-tip="Lock 1 — silver padlock">
    <rect class="hit" x="748" y="252" width="140" height="90" rx="12"/>
    ${lockPlate("padlock", 256, 1, "PADLOCK", `
      <path class="shackle" d="M812 306 v-13 a13 13 0 0 1 26 0 v13" fill="none" stroke="#dfe7ec" stroke-width="6.4"/>
      <rect x="804" y="304" width="42" height="31" rx="7" fill="#cfd8de" stroke="#5a6a72" stroke-width="2.2"/>
      <circle cx="825" cy="317" r="5" fill="#241a0e"/><rect x="822.6" y="317" width="4.8" height="10" fill="#241a0e"/>`)}
  </g>
  <g class="hotspot" data-action="keypad" data-tip="Lock 2 — keypad">
    <rect class="hit" x="748" y="352" width="140" height="90" rx="12"/>
    ${lockPlate("keypad", 356, 2, "KEYPAD", `
      <rect x="766" y="402" width="66" height="24" rx="5" fill="#04140b" stroke="#2e9e63" stroke-width="1.8"/>
      <text id="keypad-mini" x="799" y="420" text-anchor="middle" font-size="16" letter-spacing="4" fill="#8fe388" font-family="monospace">____</text>
      ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
        `<rect x="${840 + c * 14}" y="${400 + r * 11}" width="10" height="8" rx="2" fill="#3a4a52" stroke="#9fb4bd" stroke-width=".8"/>`).join("")).join("")}`)}
  </g>
  <g class="hotspot" data-action="dial" data-tip="Lock 3 — symbol dials">
    <rect class="hit" x="748" y="452" width="140" height="90" rx="12"/>
    ${lockPlate("dial", 452, 3, "SYMBOL DIALS", `
      ${[0, 1, 2].map((i) => `<circle cx="${788 + i * 40}" cy="512" r="16.5" fill="#241a0e" stroke="#c9a24d" stroke-width="2.4"/>
        <text id="dial-mini-${i}" x="${788 + i * 40}" y="520" text-anchor="middle" font-size="19">🌱</text>`).join("")}`)}
  </g>
  ${plaque(820, 40, "THE DOOR · 3 LOCKS")}
</svg>`;
}
