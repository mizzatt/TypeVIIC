// Native G pixels on A 01015. Readings are independent of scene constants.
import { writeFileSync } from 'node:fs'
import { foreRoom as f } from '../src/config/dimensions.ts'
import { pressureSection, openings, floor } from '../src/interior/layout.ts'
const scale = 47.5,
  X = (x) => 1690 + x * scale,
  Y = (y) => 670 - y * scale,
  P = (x) => X(x) - 8,
  Z = (z) => 1507 + scale * z
const line = (x, y, u, v) => `<path d="M${x} ${y}L${u} ${v}"/>`
const rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
const door = openings.at(-1)
let elevation =
  line(X(f.aft), Y(0.1), X(f.aft), Y(-3.8)) +
  line(X(f.boardAft), Y(f.boards), X(f.boardFore), Y(f.boards)) +
  line(X(13.5), Y(f.trench), X(20.55), Y(f.trench))
let plan =
  line(P(f.aft), Z(-2), P(f.aft), Z(2)) +
  rect(P(f.boardAft), Z(-0.259), 6.86 * scale, 0.518 * scale)
let oldPlan = '',
  oldSide = line(X(f.aft), Y(-2.22), X(f.face), Y(-2.22))
const { radius, centerY } = pressureSection(17.35),
  U = (z) => 3835 + 47 * z,
  V = (y) => 1299 - 47 * (y - centerY)
let cut = circle(U(0), V(centerY), radius * 47) + line(U(-0.26), V(f.boards), U(0.26), V(f.boards))
const plate = [
  [-1.6, floor(17)],
  [-1.163, floor(17)],
  [-0.574, f.trench],
  [0.574, f.trench],
  [1.163, floor(17)],
  [1.6, floor(17)],
]
for (let j = 1; j < plate.length; j++)
  cut += line(U(plate[j - 1][0]), V(plate[j - 1][1]), U(plate[j][0]), V(plate[j][1]))
for (const a of [-1, 1]) {
  for (let i = 0; i < 56; i++) {
    const x = f.aft + 0.2 * i,
      b = pressureSection(x),
      t = pressureSection(x + 0.2)
    elevation += line(X(x), Y(b.centerY + a * b.radius), X(x + 0.2), Y(t.centerY + a * t.radius))
    plan += line(P(x), Z(a * b.radius), P(x + 0.2), Z(a * t.radius))
  }
  for (const x of f.bays)
    plan += rect(
      P(x - 0.923),
      Z(a < 0 ? -f.back : f.front),
      1.846 * scale,
      (f.back - f.front) * scale,
    )
  for (const x of [14.75, 16.73, 18.71])
    oldPlan += rect(P(x - 0.93), Z(0.893 * a - 0.325), 1.86 * scale, 0.65 * scale)
  for (const y of f.tiers) cut += line(U(a * f.front), V(y), U(a * f.back), V(y))
  for (const [z, y] of [...f.lower, [f.upperZ, f.upperY]])
    cut += circle(U(a * z), V(y), 47 * f.radius)
  plan += line(P(f.face), Z(a * f.tubeZ), P(23.6), Z(a * f.tubeZ))
}
for (const y of f.tiers)
  for (const x of f.bays) elevation += line(X(x - 0.923), Y(y), X(x + 0.923), Y(y))
for (const x of [14.75, 16.73, 18.71])
  for (const y of [-1.92, -1.38]) oldSide += line(X(x - 0.93), Y(y), X(x + 0.93), Y(y))
for (const y of f.tubeY) elevation += line(X(f.face), Y(y), X(23.6), Y(y))
for (const y of [f.upperY, ...f.lower.map((a) => a[1])])
  elevation += line(X(f.reloadAft), Y(y), X(f.reloadAft + f.reloadLength), Y(y))
for (const a of [-1, 1]) {
  elevation += line(
    X(f.aft - 0.23),
    Y(door.y + (a * door.h) / 2),
    X(f.aft + 0.23),
    Y(door.y + (a * door.h) / 2),
  )
  plan += line(P(f.aft - 0.23), Z((a * door.w) / 2), P(f.aft + 0.23), Z((a * door.w) / 2))
}
const plot = (title, box, picks, model, prior) =>
  `<h2>${title}</h2><div><svg viewBox="${box}"><image width="4066" height="1792"/><g class="prior">${prior}</g><g class="model">${model}</g><g class="picks">${picks}</g></svg></div>`
writeFileSync(
  'docs/phase-51a/overlay.html',
  `<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>U 570 • Forward room registration</title>
<style>body{margin:3% auto;width:94%;max-width:1160px;color:#173138;background:#f5f2ea;font:16px/1.5 system-ui}h1,h2{font-family:Georgia;font-weight:normal}svg{display:block;background:white;width:var(--zoom,100%)}div{overflow:auto}nav{position:sticky;top:0;background:#fff;padding:10px;border-bottom:1px solid #888}label{margin-right:15px}g{fill:none}.model{color:#007981;stroke:currentColor;stroke-width:1.5}.prior{color:#8062ac;stroke:currentColor;stroke-width:1.2;stroke-dasharray:2 2}.picks{color:#cc500a;stroke:currentColor;stroke-width:1.5;stroke-dasharray:5 3}image{opacity:.56}article{max-width:570px}button{padding:.6em}</style>
<h1>U 570 / Forward room • A 01015</h1>
<p>Orange marks are readings of the 1940 scan. Teal traces the reconstructed shell, sole, bunks and storage. Violet marks the previous floor and bunks. Allow 0.10–0.25 m for reproduction and reading error. The temporary boards come from inspection photo 10.</p>
<button onclick="loadScan('https://www.uboatarchive.net/U-570/U-570GeneralPlan.jpg')">Load German sheet from U-boat Archive</button> or <input type=file accept="image/jpeg" onchange="if(this.files.length)loadScan(URL.createObjectURL(this.files[0]))"><output></output>
<nav>${['picks', 'model', 'prior', 'scan'].map((k, i) => `<label class="${k}"><input type=checkbox checked onchange="toggle('${i === 3 ? 'image' : '.' + k}',this.checked)">${['Drawing picks', '5.1A', '5.1', 'Scan'][i]}</label>`).join('')}<label>Zoom <input type=range min=100 max=300 value=100 oninput="document.body.style.setProperty('--zoom',this.value+'%')"></label></nav>
${plot('01 · Elevation — division, beds and reserve axes', '2260 620 620 260', line(2317, 665, 2317, 847) + line(2350, 781, 2660, 781) + line(2680, 710, 2780, 710) + line(2680, 756, 2780, 756), elevation, oldSide)}
${plot('02 · Plan — clear opening, bunks, boards and tube axes', '2260 1390 620 235', line(2312, 1410, 2312, 1604) + [1475, 1540].map((y) => line(2358, y, 2624, y)).join('') + [1482, 1532].map((y) => line(2680, y, 2780, y)).join(''), plan, oldPlan)}
<article>${plot('03 · Frame 70 — six reserve envelopes', '3725 1190 220 220', circle(3835, 1299, 88.5) + line(3811, 1324, 3859, 1324) + [-1, 1].map((a) => [1299, 1268].map((y) => line(3835 + 31 * a, y, 3835 + 62 * a, y)).join('')).join(''), cut, line(U(-1.65), V(-2.22), U(1.65), V(-2.22)))}</article>
<p>The original section includes projected circles from other stations. Only reserves cross this model station. The 5.1A route steps up between the lower mattresses. The envelope was calibrated with this sheet, so agreement is a fit check.</p>
<script>
function toggle(k,on){document.querySelectorAll(k).forEach(e=>{if(e.tagName!=='LABEL')e.style.visibility=on?'visible':'hidden'})}
function loadScan(url){const im=new Image(),out=document.querySelector('output')
im.onerror=()=>out.textContent='Choose the original 4066 × 1792 JPEG.'
im.onload=()=>{if(im.width!==4066||im.height!==1792)return im.onerror()
document.querySelectorAll('image').forEach(el=>el.setAttribute('href',url))
out.textContent='Sheet registered.'};im.src=url}
</script>`,
)
