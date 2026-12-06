import { mkdir, writeFile } from "node:fs/promises";

const W = 720, H = 250, FS = 15, CH = FS * 0.62, X = 28;
const C = { bg: "#0d1117", bar: "#161b22", border: "#30363d", text: "#e6edf3", dim: "#8b949e", green: "#3fb950", red: "#f85149", blue: "#58a6ff", purple: "#d2a8ff" };
const font = `font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace" font-size="${FS}"`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;");
const clips = [];

function typed(id, x, y, text, begin, cps, fill) {
  const steps = [...text].map((_, i) => ((i + 1) * CH).toFixed(1));
  const dur = text.length / cps;
  clips.push(`<clipPath id="${id}"><rect x="${x}" y="${y - FS}" height="${FS + 6}" width="0"><animate attributeName="width" values="0;${steps.join(";")}" dur="${dur.toFixed(2)}s" begin="${begin}s" fill="freeze" calcMode="discrete"/></rect></clipPath>`);
  return { svg: `<text x="${x}" y="${y}" fill="${fill}" clip-path="url(#${id})" ${font}>${esc(text)}</text>`, end: begin + dur };
}

function appear(y, parts, begin) {
  const spans = parts.map(([t, fill, bold]) => `<tspan fill="${fill}"${bold ? ' font-weight="700"' : ""}>${esc(t)}</tspan>`).join("");
  return `<text x="${X}" y="${y}" opacity="0" ${font}>${spans}<animate attributeName="opacity" from="0" to="1" dur="0.35s" begin="${begin}s" fill="freeze"/></text>`;
}

const prompt = (y) => `<text x="${X}" y="${y}" fill="${C.green}" ${font} font-weight="700">❯</text>`;
const body = [];
const L = (n) => 70 + n * 26;
const cmdX = X + CH * 2;

body.push(prompt(L(0)));
const c1 = typed("t1", cmdX, L(0), "whoami", 0.5, 12, C.text);
body.push(c1.svg);
body.push(appear(L(1), [["Korn", C.text, true], [" (Nithikorn Saenpanya)", C.dim]], c1.end + 0.3));
body.push(appear(L(2), [["Founder ", C.dim], ["@ CORTEXS", C.purple, true], ["  ·  Senior Software Engineer ", C.dim], ["@ HarmonyX", C.blue, true]], c1.end + 0.6));

const p2 = c1.end + 1.3;
body.push(`<g opacity="0">${prompt(L(3))}<animate attributeName="opacity" to="1" dur="0.01s" begin="${p2}s" fill="freeze"/></g>`);
const c2 = typed("t2", cmdX, L(3), "cat motto.txt", p2 + 0.3, 14, C.text);
body.push(c2.svg);
const motto = "Code isn't just my job. It's my life.";
const m = typed("t3", X, L(4), motto, c2.end + 0.4, 18, C.green);
// The motto gets struck through and dimmed, then the honest version types in under it.
const strike = m.end + 0.8;
body.push(`<g>${m.svg}<animate attributeName="opacity" to="0.45" dur="0.3s" begin="${strike}s" fill="freeze"/></g>`);
body.push(`<rect x="${X - 2}" y="${L(4) - 6}" height="2" width="0" fill="${C.red}"><animate attributeName="width" to="${(motto.length * CH + 4).toFixed(1)}" dur="0.45s" begin="${strike}s" fill="freeze"/></rect>`);
const fix = typed("t4", X, L(5), "AI writes it now. I just press Enter.", strike + 0.9, 18, C.green);
body.push(fix.svg);

const p3 = fix.end + 0.3;
body.push(`<g opacity="0">${prompt(L(6))}<rect x="${cmdX}" y="${L(6) - FS + 2}" width="${CH}" height="${FS + 2}" fill="${C.text}"><animate attributeName="opacity" values="1;0;1" keyTimes="0;0.5;1" dur="1s" begin="${p3}s" repeatCount="indefinite" calcMode="discrete"/></rect><animate attributeName="opacity" to="1" dur="0.01s" begin="${p3}s" fill="freeze"/></g>`);

const dots = [["#ff5f57", 22], ["#febc2e", 42], ["#28c840", 62]].map(([f, cx]) => `<circle cx="${cx}" cy="20" r="6" fill="${f}"/>`).join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>${clips.join("")}</defs>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="10" fill="${C.bg}" stroke="${C.border}"/>
<path d="M0.5 40 V10.5 A10 10 0 0 1 10.5 0.5 H${W - 10.5} A10 10 0 0 1 ${W - 0.5} 10.5 V40 Z" fill="${C.bar}"/>
<line x1="0.5" y1="40" x2="${W - 0.5}" y2="40" stroke="${C.border}"/>
${dots}
<text x="${W / 2}" y="25" text-anchor="middle" fill="${C.dim}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="12">korn@github: ~</text>
${body.join("\n")}
</svg>
`;

await mkdir("assets", { recursive: true });
await writeFile("assets/hero.svg", svg);
console.log(`hero.svg done, last line finishes at ${fix.end.toFixed(1)}s`);
