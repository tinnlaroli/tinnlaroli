// Genera los SVG del perfil (banner y tarjetas de proyecto) en modo claro y oscuro.
// Uso: node scripts/generate.mjs  → escribe en assets/
import { mkdirSync, writeFileSync } from 'node:fs';

const themes = {
  dark: {
    bg: '#0d1117', surface: '#161b22', line: '#30363d', dot: '#21262d',
    text: '#e6edf3', muted: '#8d96a0', accent: '#bc8cff', accentInk: '#d2a8ff',
    green: '#3fb950', blue: '#58a6ff', cyan: '#39c5cf', orange: '#d29922', red: '#ff7b72',
  },
  light: {
    bg: '#ffffff', surface: '#f6f8fa', line: '#d0d7de', dot: '#e6e9ee',
    text: '#1f2328', muted: '#59636e', accent: '#a475f9', accentInk: '#8250df',
    green: '#1a7f37', blue: '#0969da', cyan: '#1b7c83', orange: '#9a6700', red: '#cf222e',
  },
};

const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Logo de tinnlaroli.dev que se construye nodo por nodo; el > guiña al final. */
function logo(c, { x, y, scale }) {
  return `
  <g transform="translate(${x} ${y}) scale(${scale})">
    <g class="ink" fill="none" stroke="${c.text}" stroke-linecap="round" stroke-linejoin="round" stroke-width="15">
      <path class="draw" style="--t:.1s;--d:.7s" pathLength="1" d="M245 122 H48 Q32 122 32 138 V310"/>
      <path class="draw" style="--t:.5s;--d:.35s" pathLength="1" d="M100 160 Q84 160 84 176 V196 Q84 207 74 207 Q84 207 84 218 V238 Q84 254 100 254"/>
      <path class="draw" style="--t:2s;--d:.45s" pathLength="1" d="M232 368 V492 H310"/>
      <path class="draw" style="--t:2.3s;--d:.4s" pathLength="1" d="M350 492 H432 V436"/>
      <path class="draw" style="--t:2.15s;--d:.35s" pathLength="1" d="M412 206 V346"/>
      <rect class="draw" style="--t:2.45s;--d:.45s" pathLength="1" x="388" y="348" width="80" height="60" rx="3"/>
      <g class="wink"><path class="draw" style="--t:2.75s;--d:.3s" pathLength="1" d="M146 185 L180 206 L146 228"/></g>
      <path class="cursor" stroke-width="17" d="M196 250 H243"/>
    </g>
    <circle class="pop" style="--t:.6s" cx="32" cy="358" r="8" fill="${c.text}"/>
    <circle class="pop" style="--t:.7s" cx="32" cy="398" r="8" fill="${c.text}"/>
    <g fill="none" stroke="url(#grad)" stroke-linecap="round" stroke-width="17">
      <path class="draw" style="--t:1.2s;--d:.4s" pathLength="1" d="M66 486 L215 360"/>
      <path class="draw" style="--t:1.55s;--d:.4s" pathLength="1" d="M249 330 L395 199"/>
      <path class="draw" style="--t:1.9s;--d:.3s" pathLength="1" d="M422 162 L458 86"/>
    </g>
    <polygon class="pop" style="--t:2.15s" points="430,50 498,6 494,84" fill="#3fb950" stroke="#3fb950" stroke-width="6" stroke-linejoin="round"/>
    <g stroke-width="15" fill="${c.bg}">
      <circle class="pop" style="--t:1.05s" cx="50" cy="500" r="24" stroke="#8a3ffc"/>
      <circle class="pop" style="--t:1.5s" cx="232" cy="345" r="24" stroke="#1f9be6"/>
      <circle class="pop" style="--t:1.85s" cx="412" cy="183" r="24" stroke="#2bbf8a"/>
      <circle class="pop" style="--t:2.4s" cx="330" cy="492" r="19" stroke="#e0a00e"/>
    </g>
  </g>`;
}

const animCss = `
  .draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw var(--d) cubic-bezier(.22,1,.36,1) var(--t) forwards; }
  .pop { transform-box: fill-box; transform-origin: center; transform: scale(0); animation: pop .5s cubic-bezier(.34,1.56,.64,1) var(--t) forwards; }
  .cursor { opacity: 0; animation: show .01s linear 3.05s forwards; }
  .wink { transform-box: fill-box; transform-origin: center; animation: wink 4.5s ease-in-out 3.4s infinite; }
  .fade { opacity: 0; animation: fade .8s ease-out var(--t) forwards; }
  .pulse { animation: pulse 2s ease-in-out infinite; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  @keyframes pop { 70% { transform: scale(1.18); } to { transform: scale(1); } }
  @keyframes show { to { opacity: 1; } }
  @keyframes fade { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @keyframes wink { 0%, 12%, 100% { transform: scale(1, 1); } 5%, 8% { transform: scale(1.15, .12); } }
  @keyframes pulse { 50% { opacity: .35; } }
  @media (prefers-reduced-motion: reduce) { .draw, .pop, .cursor, .wink, .fade, .pulse { animation: none; stroke-dashoffset: 0; transform: none; opacity: 1; } }`;

const defs = (c) => `
  <defs>
    <pattern id="dots" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.4" fill="${c.dot}"/></pattern>
    <linearGradient id="grad" gradientUnits="userSpaceOnUse" x1="50" y1="500" x2="470" y2="60">
      <stop offset="0" stop-color="#8a3ffc"/><stop offset=".45" stop-color="#1f9be6"/><stop offset=".75" stop-color="#2bbf8a"/><stop offset="1" stop-color="#3fb950"/>
    </linearGradient>
    <linearGradient id="fadeR" x1="0" x2="1"><stop offset=".55" stop-color="${c.bg}" stop-opacity="0"/><stop offset="1" stop-color="${c.bg}"/></linearGradient>
  </defs>`;

function header(c) {
  const W = 1200, H = 420;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Soy Martín Lara Olivares (@tinnlaroli) · Código que deja huella">
  <title>Martín Lara Olivares · @tinnlaroli</title>
  <style>${animCss}</style>
  ${defs(c)}
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="24" fill="${c.bg}" stroke="${c.line}"/>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="24" fill="url(#dots)"/>

  <g class="fade" style="--t:.1s">
    <rect x="64" y="56" width="352" height="38" rx="19" fill="${c.surface}" stroke="${c.line}"/>
    <circle class="pulse" cx="88" cy="75" r="6" fill="${c.green}"/>
    <text x="104" y="80.5" font-family="${SANS}" font-size="15" font-weight="700" fill="${c.text}">Abierto a colaborar</text>
    <text x="262" y="80.5" font-family="${SANS}" font-size="15" fill="${c.muted}">· Córdoba, Veracruz, MX</text>
  </g>
  <text class="fade" style="--t:.25s" x="64" y="140" font-family="${SANS}" font-size="22" font-weight="700" fill="${c.text}">Código que deja huella <tspan fill="${c.accentInk}">en personas.</tspan></text>
  <text class="fade" style="--t:.4s" x="60" y="232" font-family="${SANS}" font-size="96" font-weight="800" letter-spacing="-3" fill="${c.text}">SOY</text>
  <text class="fade" style="--t:.55s" x="60" y="320" font-family="${SANS}" font-size="96" font-weight="800" letter-spacing="-3" fill="${c.accent}">MARTÍN</text>
  <text class="fade" style="--t:.7s" x="64" y="366" font-family="${MONO}" font-size="22" fill="${c.text}"><tspan font-weight="700">Lara Olivares</tspan><tspan fill="${c.muted}">  ·  @tinnlaroli</tspan></text>

  ${logo(c, { x: 800, y: 40, scale: 0.6 })}
  <text class="fade" style="--t:2.9s" x="955" y="388" text-anchor="middle" font-family="${SANS}" font-size="28" font-weight="800" letter-spacing="-1" fill="${c.text}">tinnlaroli<tspan fill="${c.blue}">.dev</tspan></text>
</svg>
`;
}

const projects = [
  {
    id: 'welltur', name: 'WELLTUR', meta: '2026 · Bienestar + datos', color: 'green', file: 'welltur/resultados.ipynb', badge: 'MILSET Brasil 2027',
    lines: ['Recomendaciones de bienestar pensadas para', 'personas reales y destinos locales.'],
    tags: ['Python', 'scikit-learn', 'Flutter', 'FastAPI'],
  },
  {
    id: 'smartur', name: 'SMARTUR', meta: '2025 · Plataforma digital', color: 'blue', file: 'smartur — docker compose ps', badge: 'ExpoCiencias Nacional',
    lines: ['Tecnología para descubrir lo mejor de las', 'Altas Montañas de Veracruz.'],
    tags: ['React', 'Node.js', 'PostgreSQL', 'Docker'],
  },
  {
    id: 'mdsystems', name: 'MDSystems', meta: '2025 · Experiencia profesional', color: 'cyan', file: 'mdsystems — alta-tienda.php', badge: 'Estadía profesional',
    lines: ['Abrir una tienda en el ERP pasó de ser un', 'trámite manual a un flujo automático.'],
    tags: ['PHP', 'MySQL', 'Mercado Pago', 'Multi-tenant'],
  },
  {
    id: 'kalev', name: 'KALEV', meta: '2024 · EdTech', color: 'orange', file: 'kalev/app', badge: 'ExpoCiencias Estatal',
    lines: ['Aprendizaje de primaria convertido en una', 'experiencia interactiva.'],
    tags: ['Android', 'Angular', 'TypeScript'],
  },
];

function card(c, p) {
  const W = 600, H = 300;
  const accent = c[p.color];
  let tx = 32;
  const tags = p.tags.map((t) => {
    const w = Math.round(t.length * 8.2 + 26);
    const g = `<rect x="${tx}" y="214" width="${w}" height="30" rx="15" fill="${c.surface}" stroke="${c.line}"/><text x="${tx + w / 2}" y="234" text-anchor="middle" font-family="${SANS}" font-size="13" font-weight="700" fill="${c.text}">${esc(t)}</text>`;
    tx += w + 8;
    return g;
  }).join('');
  const badgeW = Math.round(p.badge.length * 7.4 + 28);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(p.name)}: ${esc(p.lines.join(' '))}">
  <title>${esc(p.name)}</title>
  <style>
    .in { opacity: 0; animation: in .7s cubic-bezier(.22,1,.36,1) var(--t) forwards; }
    .bar { transform-origin: left; transform: scaleX(0); animation: grow .9s cubic-bezier(.22,1,.36,1) .1s forwards; }
    @keyframes in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes grow { to { transform: scaleX(1); } }
    @media (prefers-reduced-motion: reduce) { .in, .bar { animation: none; opacity: 1; transform: none; } }
  </style>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="20" fill="${c.bg}" stroke="${c.line}"/>
  <path d="M1 50 H${W - 1}" stroke="${c.line}"/>
  <circle cx="30" cy="25" r="6" fill="#ff5f57"/><circle cx="50" cy="25" r="6" fill="#febc2e"/><circle cx="70" cy="25" r="6" fill="#28c840"/>
  <text x="92" y="30" font-family="${MONO}" font-size="13" fill="${c.muted}">${esc(p.file)}</text>
  <rect x="${W - badgeW - 18}" y="11" width="${badgeW}" height="28" rx="14" fill="${accent}" fill-opacity=".14"/>
  <text x="${W - badgeW / 2 - 18}" y="30" text-anchor="middle" font-family="${SANS}" font-size="12.5" font-weight="800" fill="${accent}">${esc(p.badge)}</text>
  <rect class="bar" x="1" y="49" width="${W - 2}" height="3" fill="${accent}"/>

  <g class="in" style="--t:.15s">
    <circle cx="38" cy="86" r="5" fill="${accent}"/>
    <text x="52" y="91" font-family="${MONO}" font-size="14" font-weight="700" fill="${accent}">${esc(p.meta)}</text>
  </g>
  <text class="in" style="--t:.25s" x="30" y="140" font-family="${SANS}" font-size="44" font-weight="800" letter-spacing="-1.5" fill="${c.text}">${esc(p.name)}</text>
  <text class="in" style="--t:.35s" font-family="${SANS}" font-size="17" fill="${c.muted}">${p.lines.map((l, i) => `<tspan x="32" y="${172 + i * 23}">${esc(l)}</tspan>`).join('')}</text>
  <g class="in" style="--t:.45s">${tags}</g>
  <text class="in" style="--t:.55s" x="${W - 32}" y="276" text-anchor="end" font-family="${SANS}" font-size="14" font-weight="800" fill="${c.accentInk}">Ver proyecto →</text>
</svg>
`;
}

mkdirSync('assets/projects', { recursive: true });
for (const [name, c] of Object.entries(themes)) {
  writeFileSync(`assets/header-${name}.svg`, header(c));
  for (const p of projects) writeFileSync(`assets/projects/${p.id}-${name}.svg`, card(c, p));
}
console.log('SVG generados en assets/');
