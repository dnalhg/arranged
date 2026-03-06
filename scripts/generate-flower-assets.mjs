import sharp from 'sharp';
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';

const PUBLIC_DIR = join(import.meta.dirname, '..', 'public');

// ─── SVG generators per flower type ────────────────────────────────────

function roseSvg(color, highlight) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <radialGradient id="rg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${highlight}"/>
      <stop offset="100%" stop-color="${color}"/>
    </radialGradient>
  </defs>
  <!-- stem -->
  <path d="M256 320 Q250 400 256 490" stroke="#2d7a2d" stroke-width="8" fill="none"/>
  <ellipse cx="230" cy="380" rx="28" ry="14" fill="#3a9a3a" transform="rotate(-30 230 380)"/>
  <ellipse cx="282" cy="410" rx="28" ry="14" fill="#3a9a3a" transform="rotate(25 282 410)"/>
  <!-- outer petals -->
  <g transform="translate(256,220)">
    ${[0,60,120,180,240,300].map(a =>
      `<ellipse cx="0" cy="-70" rx="55" ry="80" fill="${color}" opacity="0.85" transform="rotate(${a})"/>`
    ).join('\n    ')}
    <!-- mid petals -->
    ${[30,90,150,210,270,330].map(a =>
      `<ellipse cx="0" cy="-45" rx="38" ry="55" fill="url(#rg)" opacity="0.9" transform="rotate(${a})"/>`
    ).join('\n    ')}
    <!-- centre -->
    <circle cx="0" cy="0" r="28" fill="${highlight}"/>
    <circle cx="0" cy="0" r="14" fill="${color}" opacity="0.6"/>
  </g>
</svg>`;
}

function tulipSvg(color, highlight) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- stem -->
  <path d="M256 300 Q252 400 256 500" stroke="#2d7a2d" stroke-width="8" fill="none"/>
  <path d="M256 380 Q220 360 200 370" stroke="#3a9a3a" stroke-width="5" fill="none"/>
  <ellipse cx="195" cy="370" rx="22" ry="10" fill="#3a9a3a" transform="rotate(-15 195 370)"/>
  <!-- petals -->
  <g transform="translate(256,200)">
    <!-- back petals -->
    <path d="M0,20 Q-60,-40 -30,-100 Q0,-120 0,-100 Z" fill="${color}" opacity="0.8"/>
    <path d="M0,20 Q60,-40 30,-100 Q0,-120 0,-100 Z" fill="${color}" opacity="0.8"/>
    <!-- front petals -->
    <path d="M0,20 Q-70,-20 -40,-90 Q-10,-110 0,-80 Z" fill="${highlight}"/>
    <path d="M0,20 Q70,-20 40,-90 Q10,-110 0,-80 Z" fill="${highlight}"/>
    <!-- centre petal -->
    <path d="M-15,20 Q-20,-60 0,-95 Q20,-60 15,20 Z" fill="${color}" opacity="0.7"/>
  </g>
</svg>`;
}

function lilySvg(color, highlight) {
  const petals = 6;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${highlight}"/>
      <stop offset="100%" stop-color="${color}"/>
    </linearGradient>
  </defs>
  <!-- stem -->
  <path d="M256 310 Q250 400 256 500" stroke="#2d7a2d" stroke-width="7" fill="none"/>
  <ellipse cx="228" cy="390" rx="30" ry="12" fill="#3a9a3a" transform="rotate(-20 228 390)"/>
  <!-- petals (star-shaped, open) -->
  <g transform="translate(256,210)">
    ${Array.from({length: petals}, (_, i) => {
      const a = i * (360 / petals);
      return `<ellipse cx="0" cy="-65" rx="28" ry="75" fill="url(#lg)" opacity="0.85" transform="rotate(${a})"/>`;
    }).join('\n    ')}
    <!-- inner detail -->
    ${Array.from({length: petals}, (_, i) => {
      const a = i * (360 / petals) + 30;
      return `<ellipse cx="0" cy="-30" rx="6" ry="30" fill="${color}" opacity="0.4" transform="rotate(${a})"/>`;
    }).join('\n    ')}
    <!-- stamens -->
    ${Array.from({length: 5}, (_, i) => {
      const a = i * 72;
      return `<line x1="0" y1="0" x2="${Math.sin(a*Math.PI/180)*25}" y2="${-Math.cos(a*Math.PI/180)*25}" stroke="#996600" stroke-width="2"/>
    <circle cx="${Math.sin(a*Math.PI/180)*28}" cy="${-Math.cos(a*Math.PI/180)*28}" r="4" fill="#cc8800"/>`;
    }).join('\n    ')}
    <circle cx="0" cy="0" r="10" fill="#ffffcc"/>
  </g>
</svg>`;
}

function eucalyptusSvg() {
  const leaves = [];
  for (let i = 0; i < 9; i++) {
    const y = 60 + i * 45;
    const side = i % 2 === 0 ? -1 : 1;
    const angle = side * 35;
    leaves.push(`<ellipse cx="${256 + side * 30}" cy="${y}" rx="22" ry="35" fill="#5aaa5a" opacity="0.85" transform="rotate(${angle} ${256 + side * 30} ${y})"/>`);
    leaves.push(`<ellipse cx="${256 + side * 30}" cy="${y}" rx="18" ry="28" fill="#7acc7a" opacity="0.5" transform="rotate(${angle} ${256 + side * 30} ${y})"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path d="M256 40 Q254 260 256 490" stroke="#3d8a3d" stroke-width="5" fill="none"/>
  ${leaves.join('\n  ')}
</svg>`;
}

function fernSvg() {
  const fronds = [];
  for (let i = 0; i < 14; i++) {
    const y = 80 + i * 28;
    const side = i % 2 === 0 ? -1 : 1;
    const len = 60 - Math.abs(i - 7) * 5;
    const angle = side * 45;
    fronds.push(`<path d="M256,${y} Q${256 + side * len * 0.5},${y - 10} ${256 + side * len},${y - 5}" stroke="#3a8a3a" stroke-width="2.5" fill="none"/>`);
    for (let j = 1; j <= 3; j++) {
      const fx = 256 + side * len * (j / 4);
      const fy = y - 3 * j;
      fronds.push(`<ellipse cx="${fx}" cy="${fy}" rx="4" ry="10" fill="#4ca04c" opacity="0.7" transform="rotate(${angle} ${fx} ${fy})"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path d="M256 50 Q254 260 256 490" stroke="#2d7a2d" stroke-width="4" fill="none"/>
  ${fronds.join('\n  ')}
</svg>`;
}

function ivySvg() {
  const leaves = [];
  for (let i = 0; i < 8; i++) {
    const y = 60 + i * 55;
    const side = i % 2 === 0 ? -1 : 1;
    const cx = 256 + side * 40;
    // ivy leaf = 3-pointed shape
    leaves.push(`<path d="M${cx},${y + 15} Q${cx - 15},${y - 5} ${cx},${y - 20} Q${cx + 15},${y - 5} ${cx},${y + 15} Z" fill="#3a8a3a" opacity="0.9"/>`);
    leaves.push(`<path d="M${cx},${y + 15} Q${cx - 25},${y + 5} ${cx - 20},${y - 10} L${cx},${y} Z" fill="#4ca04c" opacity="0.7"/>`);
    leaves.push(`<path d="M${cx},${y + 15} Q${cx + 25},${y + 5} ${cx + 20},${y - 10} L${cx},${y} Z" fill="#4ca04c" opacity="0.7"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path d="M256 30 Q240 150 260 260 Q240 370 256 490" stroke="#2d7a2d" stroke-width="4" fill="none"/>
  ${leaves.join('\n  ')}
</svg>`;
}

function babysBreathSvg() {
  const flowers = [];
  // scattered small white flowers
  const positions = [
    [180,120],[280,100],[220,180],[300,170],[160,200],[256,140],
    [200,260],[310,240],[170,300],[260,280],[230,340],[290,320],
    [210,80],[340,150],[150,250],[280,360],[330,280],[190,360],
    [256,210],[320,110],[240,300],[160,150],[290,200],[220,120],
  ];
  for (const [x, y] of positions) {
    const r = 5 + Math.random() * 4;
    flowers.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="white" opacity="0.9"/>`);
    flowers.push(`<circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="#eeeedd"/>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- stems -->
  <path d="M256 490 Q240 350 200 250 Q170 180 180 120" stroke="#7ab87a" stroke-width="3" fill="none"/>
  <path d="M256 490 Q260 350 280 240 Q300 170 310 110" stroke="#7ab87a" stroke-width="3" fill="none"/>
  <path d="M256 490 Q256 380 256 300 Q256 220 256 140" stroke="#7ab87a" stroke-width="3" fill="none"/>
  <path d="M230 350 Q190 310 160 250" stroke="#7ab87a" stroke-width="2" fill="none"/>
  <path d="M280 330 Q310 290 330 240" stroke="#7ab87a" stroke-width="2" fill="none"/>
  ${flowers.join('\n  ')}
</svg>`;
}

function lavenderSvg() {
  const buds = [];
  for (let i = 0; i < 12; i++) {
    const y = 80 + i * 18;
    const spread = Math.max(0, 12 - Math.abs(i - 5) * 2);
    buds.push(`<ellipse cx="${256 - spread}" cy="${y}" rx="8" ry="6" fill="#9966cc" opacity="0.85"/>`);
    buds.push(`<ellipse cx="${256 + spread}" cy="${y}" rx="8" ry="6" fill="#aa77dd" opacity="0.85"/>`);
    if (spread > 4) {
      buds.push(`<ellipse cx="256" cy="${y}" rx="6" ry="5" fill="#bb88ee" opacity="0.7"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <path d="M256 490 Q254 350 256 280" stroke="#5a8a3a" stroke-width="5" fill="none"/>
  <path d="M256 280 Q255 180 256 70" stroke="#5a8a3a" stroke-width="4" fill="none"/>
  <ellipse cx="236" cy="350" rx="20" ry="8" fill="#5a8a3a" transform="rotate(-25 236 350)"/>
  <ellipse cx="276" cy="380" rx="20" ry="8" fill="#5a8a3a" transform="rotate(25 276 380)"/>
  ${buds.join('\n  ')}
</svg>`;
}

function daisySvg() {
  const petalCount = 12;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- stem -->
  <path d="M256 310 Q252 400 256 490" stroke="#3a8a3a" stroke-width="6" fill="none"/>
  <ellipse cx="232" cy="380" rx="25" ry="12" fill="#4a9a4a" transform="rotate(-20 232 380)"/>
  <!-- petals -->
  <g transform="translate(256,210)">
    ${Array.from({length: petalCount}, (_, i) => {
      const a = i * (360 / petalCount);
      return `<ellipse cx="0" cy="-55" rx="16" ry="50" fill="white" stroke="#eee" stroke-width="1" transform="rotate(${a})"/>`;
    }).join('\n    ')}
    <!-- centre -->
    <circle cx="0" cy="0" r="30" fill="#ffcc00"/>
    <circle cx="0" cy="0" r="20" fill="#eebb00"/>
    <circle cx="-5" cy="-5" r="4" fill="#ddaa00" opacity="0.5"/>
    <circle cx="8" cy="-3" r="3" fill="#ddaa00" opacity="0.5"/>
    <circle cx="2" cy="8" r="3.5" fill="#ddaa00" opacity="0.5"/>
  </g>
</svg>`;
}

function sunflowerSvg() {
  const outerPetals = 18;
  const innerPetals = 14;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <!-- stem -->
  <path d="M256 320 Q250 400 256 500" stroke="#3a7a2a" stroke-width="10" fill="none"/>
  <ellipse cx="222" cy="380" rx="35" ry="16" fill="#4a9a3a" transform="rotate(-25 222 380)"/>
  <ellipse cx="290" cy="420" rx="35" ry="16" fill="#4a9a3a" transform="rotate(20 290 420)"/>
  <!-- petals -->
  <g transform="translate(256,210)">
    ${Array.from({length: outerPetals}, (_, i) => {
      const a = i * (360 / outerPetals);
      return `<ellipse cx="0" cy="-80" rx="18" ry="55" fill="#f0a000" transform="rotate(${a})"/>`;
    }).join('\n    ')}
    ${Array.from({length: innerPetals}, (_, i) => {
      const a = i * (360 / innerPetals) + 10;
      return `<ellipse cx="0" cy="-55" rx="14" ry="40" fill="#ffbb22" transform="rotate(${a})"/>`;
    }).join('\n    ')}
    <!-- centre -->
    <circle cx="0" cy="0" r="42" fill="#5a3a1a"/>
    <circle cx="0" cy="0" r="34" fill="#6a4a2a"/>
    <!-- seed pattern -->
    ${Array.from({length: 12}, (_, i) => {
      const a = i * 30 * Math.PI / 180;
      const r = 18;
      return `<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r}" r="3" fill="#4a3010" opacity="0.6"/>`;
    }).join('\n    ')}
    ${Array.from({length: 8}, (_, i) => {
      const a = i * 45 * Math.PI / 180;
      const r = 10;
      return `<circle cx="${Math.cos(a)*r}" cy="${Math.sin(a)*r}" r="2.5" fill="#4a3010" opacity="0.5"/>`;
    }).join('\n    ')}
  </g>
</svg>`;
}

// ─── Flower definitions ────────────────────────────────────────────────

const flowers = [
  // Roses
  { id: 'rose-red-01', category: 'roses', gen: () => roseSvg('#cc2233', '#ee6677') },
  { id: 'rose-pink-01', category: 'roses', gen: () => roseSvg('#e87aa0', '#f5b5c8') },
  { id: 'rose-white-01', category: 'roses', gen: () => roseSvg('#e8e0d8', '#ffffff') },
  // Tulips
  { id: 'tulip-red-01', category: 'tulips', gen: () => tulipSvg('#cc2233', '#ee5566') },
  { id: 'tulip-yellow-01', category: 'tulips', gen: () => tulipSvg('#eebb00', '#ffdd44') },
  { id: 'tulip-purple-01', category: 'tulips', gen: () => tulipSvg('#7733aa', '#aa66dd') },
  // Lilies
  { id: 'lily-white-01', category: 'lilies', gen: () => lilySvg('#e8e0d8', '#ffffff') },
  { id: 'lily-orange-01', category: 'lilies', gen: () => lilySvg('#dd6600', '#ff9933') },
  { id: 'lily-pink-01', category: 'lilies', gen: () => lilySvg('#dd6688', '#ffaacc') },
  // Greenery
  { id: 'eucalyptus-01', category: 'greenery', gen: eucalyptusSvg },
  { id: 'fern-01', category: 'greenery', gen: fernSvg },
  { id: 'ivy-01', category: 'greenery', gen: ivySvg },
  // Fillers
  { id: 'babys-breath-01', category: 'fillers', gen: babysBreathSvg },
  { id: 'lavender-01', category: 'fillers', gen: lavenderSvg },
  { id: 'daisy-01', category: 'fillers', gen: daisySvg },
  { id: 'sunflower-01', category: 'fillers', gen: sunflowerSvg },
];

// ─── Generate PNGs ─────────────────────────────────────────────────────

async function generate() {
  for (const flower of flowers) {
    const svg = flower.gen();
    const svgBuffer = Buffer.from(svg);

    const dir = join(PUBLIC_DIR, 'flowers', flower.category);
    mkdirSync(dir, { recursive: true });

    const fullPath = join(dir, `${flower.id}.png`);
    const thumbPath = join(dir, `${flower.id}-thumb.png`);

    await sharp(svgBuffer)
      .resize(512, 512)
      .png()
      .toFile(fullPath);

    await sharp(svgBuffer)
      .resize(128, 128)
      .png()
      .toFile(thumbPath);

    console.log(`  ${flower.id}: ${fullPath} + thumb`);
  }
  console.log(`\nDone! Generated ${flowers.length} flowers (${flowers.length * 2} files total).`);
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
