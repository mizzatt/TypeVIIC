// Native G pixels on A 01015. Readings are independent of scene constants.
import { writeFileSync } from 'node:fs'
import { accommodation as a } from '../src/config/dimensions.ts'
import { pressureSection, openings, floor } from '../src/interior/layout.ts'
const scale = 47.5,
  X = (x) => 1690 + x * scale,
  Y = (y) => 670 - y * scale,
  P = (x) => X(x) - 8,
  Z = (z) => 1507 + scale * z
const line = (x, y, u, v) => `<path d="M${x} ${y}L${u} ${v}"/>`
const rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const d = openings[3],
  y = floor(a.ward)
const mark = (x, s) => line(P(x), Z(s * a.front), P(x), Z(s * a.back))
const footprint = (lo, hi, z, w) => rect(P(lo), Z(z), scale * (hi - lo), scale * w)
const planPicks =
  [1988, 2083, 2184, 2274].map((x) => line(x, 1425, x, 1490)).join('') +
  [2024, 2093, 2184, 2274].map((x) => line(x, 1522, x, 1590)).join('') +
  line(1937, 1479, 1937, 1518) +
  line(2312, 1418, 2312, 1595) +
  line(1937, 1522, 2093, 1522) +
  line(1988, 1490, 2083, 1490)
const elevationPicks =
  line(1945, 712, 1945, 783) + line(1945, 762, 2317, 762) + line(2317, 648, 2317, 786)
const prior =
  [5.973, 7.257, 8.73, 10.75].map((u) => mark(u, 1)).join('') +
  [8.49, 10.75].map((u) => mark(u, -1)).join('') +
  footprint(6.68, 7.7, -0.95, 0.48) +
  footprint(12.575, 12.865, -1.185, 0.71) +
  footprint(12.575, 12.865, 0.475, 0.71)
let plan =
  [a.captain, a.ward, a.chiefs, a.stores].map((u) => mark(u, -1)).join('') +
  [a.listening, a.opposite, a.chiefs, a.stores].map((u) => mark(u, 1)).join('')
let elevation = line(X(a.throat), Y(y), X(a.end), Y(y)) + line(X(a.end), Y(0.13), X(a.end), Y(-3.9))
for (const s of [-1, 1]) {
  plan +=
    line(P(a.throat), Z(d.z + (s * d.w) / 2), P(a.throat + 0.2), Z(d.z + (s * d.w) / 2)) +
    line(P(a.end), Z((s * openings[4].w) / 2), P(a.end), Z(1.95 * s))
  elevation += line(X(a.throat), Y(d.y + (s * d.h) / 2), X(a.throat + d.dish), Y(-1.9 + s * 2.34))
  for (let i = 0; i < 39; i++) {
    const x = a.throat + i * 0.2,
      t = x + 0.2,
      b = pressureSection(x),
      v = pressureSection(t)
    plan += line(P(x), Z(s * b.radius), P(t), Z(s * v.radius))
    elevation += line(X(x), Y(b.centerY + s * b.radius), X(t), Y(v.centerY + s * v.radius))
  }
}
for (const [lo, hi, z] of [
  [a.captain, a.ward, -1.206],
  [a.ward, a.chiefs, -1.206],
  [a.opposite, a.chiefs, 1.041],
  [a.chiefs, a.stores, -1.041],
  [a.chiefs, a.stores, 1.041],
]) {
  plan += footprint(lo + 0.042, hi - 0.042, z - 0.298, 0.596)
  if (z < 0) elevation += line(X(lo), Y(a.lower), X(hi), Y(a.lower))
  if (z > 0) elevation += line(X(lo), Y(a.upper), X(hi), Y(a.upper))
}
for (const [lo, hi] of [
  [5.84, a.listening],
  [a.listening, a.opposite],
]) {
  plan +=
    footprint(lo + 0.03, hi - 0.03, 0.69, 0.799) +
    circle(P((lo + hi) / 2 + 0.064), Z(0.69), 0.167 * scale)
}
plan +=
  footprint(7.873, 8.419, -0.896, 0.508) +
  footprint(8.927, 10.165, -0.9, 0.521) +
  circle(P(12.812), Z(-1.144), 0.197 * scale) +
  footprint(12.506, 13.1, 0.66, 0.746)
const section = pressureSection(8.5),
  U = (z) => 3838 + 47.5 * z,
  V = (h) => 884 - 47.5 * (h - section.centerY)
let cut = circle(U(0), 884, section.radius * scale) + line(U(-2.21), V(y), U(2.21), V(y))
for (const s of [-1, 1]) {
  const points = [
    [a.front, a.top],
    [1.03, -0.345],
    [a.back, -0.918],
    [a.back, y],
  ]
  for (let i = 1; i < points.length; i++)
    cut += line(U(s * points[i - 1][0]), V(points[i - 1][1]), U(s * points[i][0]), V(points[i][1]))
  cut += line(U(a.front * s), V(a.top), U(a.front * s), V(y))
}
cut +=
  rect(U(-1.504), V(a.lower + 0.1), 0.596 * scale, 0.44 * scale) +
  rect(U(0.693), V(-1.158), 0.799 * scale, 0.068 * scale)
const picks =
  circle(3838, 884, 107) +
  line(3732, 886, 3944, 886) +
  line(3821, 802, 3821, 886) +
  line(3852, 802, 3852, 886)
const plot = (title, box, picks, model, prior) =>
  `<h2>${title}</h2><div><svg viewBox="${box}"><image width="4066" height="1792"/><g class="prior">${prior}</g><g class="model">${model}</g><g class="picks">${picks}</g></svg></div>`
writeFileSync(
  'docs/phase-51b/overlay.html',
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>U 570 • Room 5 registration</title>
<style>body{margin:3% auto;width:94%;max-width:1160px;color:#173138;background:#f5f2ea;font:16px/1.5 system-ui}h1,h2{font-family:Georgia;font-weight:normal}svg{display:block;background:white;width:var(--zoom,100%)}div{overflow:auto}nav{position:sticky;top:0;background:#fff;padding:10px;border-bottom:1px solid #888}label{margin-right:15px}g{fill:none}.model{color:#007981;stroke:currentColor;stroke-width:1.5}.prior{color:#8062ac;stroke:currentColor;stroke-width:1.2;stroke-dasharray:2 2}.picks{color:#cc500a;stroke:currentColor;stroke-width:1.5;stroke-dasharray:5 3}image{opacity:.56}article{max-width:570px}button{padding:.6em}</style>
<h1>U 570 / Room 5 • A 01015</h1>
<p>Orange marks are readings from the 1940 drawing. Teal shows the reconstructed envelope and selected fittings. Violet shows the previous partitions, captain’s table and end cupboards. Allow 0.10–0.25 m for scan registration. Select a layer to hide it.</p>
<button onclick="loadScan('https://www.uboatarchive.net/U-570/U-570GeneralPlan.jpg')">Load German sheet from U-boat Archive</button> or <input type=file accept="image/jpeg" onchange="if(this.files.length)loadScan(URL.createObjectURL(this.files[0]))"><output></output>
<nav>${['picks', 'model', 'prior', 'scan'].map((k, i) => `<label class="${k}"><input type=checkbox checked onchange="toggle('${i === 3 ? 'image' : '.' + k}',this.checked)">${['Drawing picks', '5.1B', '5.1A', 'Scan'][i]}</label>`).join('')}<label>Zoom <input type=range min=100 max=300 value=100 oninput="document.body.style.setProperty('--zoom',this.value+'%')"></label></nav>
${plot('01 · Elevation — pressure body, sole and tiers', '1900 614 460 279', elevationPicks, elevation, '')}
${plot('02 · Plan — port above, bow to the right', '1900 1381 460 255', planPicks, plan, prior)}
<p>From left to right on the port side are the battery switch recess, captain’s berth and desk, wardroom with table, chiefs’ bunks and washroom. Opposite are wireless and listening benches with seats, two pairs of berths and the provision store. The aisle passes between staggered partitions.</p>
<article>${plot('03 · Section 55 — pressure shell and passage', '3710 754 256 260', picks, cut, '')}</article>
<p>The transverse drawing labels the adjacent wireless space. At nominal X 8.50 the reconstruction cuts through the stagger between rooms. Compare the shell, floor and partition offsets. The bench and transom are shown as projected outlines. The drawing was also used for calibration.</p>
<script>
function toggle(k,on){document.querySelectorAll(k).forEach(e=>{if(e.tagName!=='LABEL')e.style.visibility=on?'visible':'hidden'})}
function loadScan(url){const im=new Image(),out=document.querySelector('output')
im.onerror=()=>out.textContent='Choose the original 4066 × 1792 JPEG.'
im.onload=()=>{if(im.width!==4066||im.height!==1792)return im.onerror()
document.querySelectorAll('image').forEach(el=>el.setAttribute('href',url))
out.textContent='Sheet registered.'};im.src=url}
</script>`,
)
