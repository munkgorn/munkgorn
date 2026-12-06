import { mkdir, writeFile } from "node:fs/promises";

const JOBS = [
  { company: "HarmonyX Solution Co., Ltd.", role: "Senior Software Engineer, Full Stack", from: [2026, 4], to: null, current: true },
  { company: "The Xzentrix Co., Ltd.", role: "Software Engineer, Backend (contract)", detail: "NPA/NPL management system · Go (Fiber), PostgreSQL, Directus, Kubernetes", from: [2025, 7], to: [2026, 3] },
  { company: "WSOL Public Company Limited", role: "Software Developer", detail: "formerly Sabuy Infrastructure · React, Next.js, Node.js, .NET", from: [2021, 3], to: [2025, 6] },
  { company: "Friendly Soft Pro", role: "Fullstack Developer", detail: "PHP", from: [2018, 4], to: [2021, 2] },
  { company: "iDESIGN.CO.TH", role: "PHP Developer", from: [2015, 3], to: [2018, 3], toLabel: "2018" },
  { company: "Dreamhatch", role: "iOS Developer", from: [2014, 9], to: [2014, 11], lane: 1 },
  { company: "iDESIGN.CO.TH", role: "PHP Developer, Internship", from: [2014, 2], to: [2014, 12] },
];

const THEMES = {
  light: { ink: "#1f2328", muted: "#59636e", soft: "#818b98", rule: "#d1d9e0", card: "#f6f8fa", span: "#afb8c1", accent: "#1a7f37", accentTint: "#dafbe1" },
  dark: { ink: "#f0f6fc", muted: "#9198a1", soft: "#656c76", rule: "#3d444d", card: "#151b23", span: "#545d68", accent: "#3fb950", accentTint: "#0f2a19" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SANS = `'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif`;
const MONO = `'Geist Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

const W = 880, TOP = 24, PER_YEAR = 56, BREAK_H = 32, END_YEAR = 2027, START_YEAR = 2014;
const AXIS_X = 100, LANE_W = 8, LANE_GAP = 4, CARD_X = 144, CARD_W = 704, CARD_H = 48, CARD_GAP = 12, ELBOW_X = 128, R = 8;
const now = new Date();
const nowT = now.getFullYear() + now.getMonth() / 12 + now.getDate() / 365;

const t = ([y, m]) => y + (m - 1) / 12;

// Years where no role starts or ends carry no card, so runs of them collapse into one short "…" band.
const kept = new Set(JOBS.flatMap((j) => [j.from[0], j.to ? j.to[0] : now.getFullYear()]));
const bands = [];
for (let year = END_YEAR - 1; year >= START_YEAR; year--) {
  const last = bands[bands.length - 1];
  if (!kept.has(year) && last && !last.kept) last.lo = year;
  else bands.push({ lo: year, hi: year + 1, kept: kept.has(year) });
}
let acc = TOP;
for (const b of bands) { b.y = acc; b.h = b.kept ? PER_YEAR : BREAK_H; acc += b.h; }
const yOf = (time) => {
  for (const b of bands) if (time >= b.lo) return b.y + ((b.hi - Math.min(time, b.hi)) / (b.hi - b.lo)) * b.h;
  return acc;
};
const snap = (v) => Math.round(v / 4) * 4;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const period = (j) => `${MONTHS[j.from[1] - 1]} ${j.from[0]} – ${j.to ? j.toLabel ?? `${MONTHS[j.to[1] - 1]} ${j.to[0]}` : "Present"}`;

let prevBottom = -Infinity;
const placed = JOBS.map((j) => {
  const spanTop = yOf(j.to ? t(j.to) + 1 / 12 : nowT);
  const spanBottom = yOf(t(j.from));
  const mid = snap((spanTop + spanBottom) / 2);
  const cardY = Math.max(mid - CARD_H / 2, prevBottom + CARD_GAP);
  prevBottom = cardY + CARD_H;
  const laneX = AXIS_X + (j.lane ?? 0) * (LANE_W + LANE_GAP);
  return { ...j, spanTop, spanBottom, mid, cardY, laneX };
});
const H = snap(Math.max(prevBottom, yOf(START_YEAR)) + 24);

function leader(p, c) {
  const x0 = p.laneX + LANE_W, y0 = p.mid, y1 = p.cardY + CARD_H / 2;
  if (y0 === y1) return `<line x1="${x0}" y1="${y0}" x2="${CARD_X}" y2="${y0}" stroke="${c}" stroke-width="1"/>`;
  return `<path d="M${x0} ${y0} H${ELBOW_X - R} A${R} ${R} 0 0 1 ${ELBOW_X} ${y0 + R} V${y1 - R} A${R} ${R} 0 0 0 ${ELBOW_X + R} ${y1} H${CARD_X}" fill="none" stroke="${c}" stroke-width="1"/>`;
}

function render(name, c) {
  const id = `timeline-${name}`;
  const out = [];
  out.push(`<line x1="${AXIS_X + LANE_W / 2}" y1="${TOP}" x2="${AXIS_X + LANE_W / 2}" y2="${yOf(START_YEAR)}" stroke="${c.rule}" stroke-width="1"/>`);
  for (const b of bands) {
    const y = snap(b.y + b.h);
    out.push(`<line x1="${AXIS_X - 8}" y1="${y}" x2="${AXIS_X}" y2="${y}" stroke="${c.rule}" stroke-width="1"/>`);
    out.push(`<text x="${AXIS_X - 16}" y="${snap(b.y + b.h / 2) + 4}" text-anchor="end" fill="${c.soft}" font-size="12" font-family="${MONO}">${b.kept ? b.lo : "…"}</text>`);
  }
  for (const p of placed) {
    const stroke = p.current ? c.accent : c.soft;
    out.push(leader(p, stroke));
    out.push(`<rect x="${p.laneX}" y="${p.spanTop.toFixed(1)}" width="${LANE_W}" height="${Math.max(4, p.spanBottom - p.spanTop).toFixed(1)}" rx="4" fill="${p.current ? c.accent : c.span}"/>`);
    out.push(`<rect x="${CARD_X}" y="${p.cardY}" width="${CARD_W}" height="${CARD_H}" rx="6" fill="${p.current ? c.accentTint : c.card}" stroke="${p.current ? c.accent : c.rule}" stroke-width="1"/>`);
    out.push(`<text x="${CARD_X + 16}" y="${p.cardY + 20}" fill="${c.ink}" font-size="16" font-weight="600" font-family="${SANS}">${esc(p.company)}</text>`);
    out.push(`<text x="${CARD_X + CARD_W - 16}" y="${p.cardY + 20}" text-anchor="end" fill="${p.current ? c.accent : c.soft}" font-size="12" font-family="${MONO}">${period(p)}</text>`);
    const detail = p.detail ? `<tspan fill="${c.soft}"> · ${esc(p.detail)}</tspan>` : "";
    out.push(`<text x="${CARD_X + 16}" y="${p.cardY + 38}" fill="${c.muted}" font-size="12" font-family="${SANS}">${esc(p.role)}${detail}</text>`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="${id}-title ${id}-desc">
<title id="${id}-title">Work experience timeline</title>
<desc id="${id}-desc">Career timeline of Nithikorn Saenpanya from 2014 to the present, newest first: HarmonyX (current), The Xzentrix, WSOL, Friendly Soft Pro, iDESIGN, Dreamhatch and an iDESIGN internship, with bars sized to the length of each role; years with no change are collapsed.</desc>
${out.join("\n")}
</svg>
`;
}

await mkdir("assets", { recursive: true });
for (const [name, theme] of Object.entries(THEMES)) {
  await writeFile(`assets/timeline-${name}.svg`, render(name, theme));
}
console.log(`timeline ${W}x${H}, ${placed.length} roles`);
