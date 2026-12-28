// Document-space comparisons. Keep the independent picks in scan pixels.
// No third-party imagery is bundled with the report.
import { writeFileSync } from 'node:fs'
import { pressureSection, floor, openings } from '../src/interior/layout.ts'
import { createInterior } from '../src/interior/model.ts'
import { bowHeights } from '../src/interior/quarters.ts'
import { pressureAft, pressureForward } from '../src/config/dimensions.ts'
const scale = 47.5
const X = (x) => 1690 + x * scale,
  Y = (y) => 670 - y * scale,
  P = (x) => 1682 + x * scale,
  Z = (z) => 1507 + z * scale
const line = (x, y, u, v) => `<path d="M${x} ${y}L${u} ${v}"/>`
const rect = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`
const circle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`
let g = line(470, 775, 1319, 775) + line(1319, 763, 2317, 763) + line(2317, 781, 2694, 781)
for (const x of [971, 1319, 1610, 1945, 2317]) g += line(x, 569, x, 787)
for (const y of [710, 756]) g += line(2680, y, 2780, y)
let h = '',
  p = '',
  q = ''
for (const sign of [-1, 1]) {
  const path = []
  for (let i = 0; i <= 400; i++) {
    const x = pressureAft + ((pressureForward - pressureAft) * i) / 400
    const { centerY, radius } = pressureSection(x)
    path.push([X(x).toFixed(2), Y(centerY + radius * sign).toFixed(2)])
  }
  h += '<polyline points="' + path.join(' ') + '"/>'
  for (const [a, b, u, w] of [
    [830, 950, 46, 46],
    [1032, 1289, 49, 54],
    [1385, 1565, 43, 31],
    [2196, 2291, 43, 31],
    [2350, 2623, 46, 31],
  ])
    q += rect(a, 1507 + sign * u - w / 2, b - a, w)
}
for (const x of [975, 1308, 1575, 1937, 2312]) q += line(x, 1404, x, 1610)
for (const x of [1937, 2024, 2093]) q += line(x, 1526, x, 1581)
for (const x of [1755, 1800, 1868]) q += circle(x, 1507, 12)
const ends = [-23.7, ...openings.map((d) => d.x), 22.72]
for (const [i, x] of ends.slice(1).entries()) {
  const y = Y(floor((x + ends[i]) / 2))
  h += line(X(ends[i]), y, X(x), y)
}
for (const { x, y, h: height, dish, w, z } of openings) {
  const t = X(x + dish)
  const { centerY, radius } = pressureSection(x + dish)
  h +=
    line(t, Y(centerY + radius), X(x), Y(y + height / 2)) +
    line(X(x), Y(y - height / 2), t, Y(centerY - radius))
  for (const s of [-1, 1]) p += line(P(x), Z(z + (w / 2) * s), P(x + dish), Z(radius * s))
}
for (const y of bowHeights) h += rect(X(21.12), Y(y + 0.37), scale * 2.55, 0.74 * scale)
for (const b of createInterior().blocks)
  if (b.level === 'hull')
    p += rect(P(b.x - b.length / 2), Z(b.z - b.width / 2), scale * b.length, scale * b.width)
let cuts = ''
for (const [x, cx, cy, d, n] of [
  [-21.4, 147, 252, 143, 6],
  [-16.6, 147, 630, 171, 14],
  [-10.75, 147, 1046, 186, 24],
  [-1.9, 430, 384, 200, '41/42'],
  [8.4, 430, 754, 191, 55],
  [17.35, 430, 1124, 160, 70],
]) {
  const { radius, centerY } = pressureSection(x),
    r = radius * 42.5,
    offset = (centerY - floor(x)) * 42.5
  const a = Math.sqrt(r * r - offset * offset)
  cuts += `<text x="${cx}" y="${cy - 120}" font-size="14" text-anchor="middle">∅ ${(radius * 2).toFixed(2)} m · ${n}</text><g class="picks">${circle(cx, cy, d / 2)}</g><g class="model">${circle(cx, cy, r) + line(cx - a, cy + offset, cx + a, cy + offset)}</g>`
}
const plot = (label, view, trace, model) =>
  `<h2>${label}</h2><div><svg viewBox="${view}"><image class="G" width="4066" height="1792"/><g class="picks">${trace}</g><g class="model">${model}</g></svg></div>`
writeFileSync(
  'docs/phase-51/overlay.html',
  `<!doctype html><meta charset="utf-8"><title>U 570 · Drawing registration</title>
<style>body{background:#f1ede4;color:#20393d;margin:3vw;font:16px/1.52 system-ui}h1,h2{font-family:Georgia;font-weight:400}nav{position:sticky;top:0;background:#20393d;color:white;padding:12px}button,input{accent-color:teal;padding:6px}label{margin-right:20px}div{background:white;overflow:auto}svg{display:block;width:var(--w,100%)}.picks,.model{fill:none;stroke-width:2}.picks{stroke:#d54f14;stroke-dasharray:6 3}.model{stroke:#007f88;stroke-width:1.6}image{opacity:.6}.sections{max-width:610px}p{max-width:88ch}</style>
<h1>U 570 &nbsp; / &nbsp; Registered sections</h1>
<p>Orange dashes show selected readings of A 01015. Teal shows the generated shell, floors, passage returns, sealed bow envelopes and walking exclusions. The rectangles in plan bound obstructions, including furniture. They do not trace individual castings. Offsets and line widths are approximate. Read alongside registration.md.</p>
<nav><label><input type=checkbox checked onchange="layer('.picks',this.checked)">Drawing picks</label><label><input type=checkbox checked onchange="layer('.model',this.checked)">Model</label><label>Zoom <input type=range min=100 max=400 value=100 oninput="document.body.style.setProperty('--w',this.value+'%')"></label><label>Scan <input type=range min=0 max=100 value=60 oninput="document.querySelectorAll('image').forEach(i=>i.style.opacity=this.value/100)"></label></nav>
<p>Load the original German arrangement and Taylor redraw from U-boat Archive or choose each native JPEG locally. Scans remain separate for rights reasons.</p>
<button onclick="archive()">Load archive scans</button> <input type=file accept="image/jpeg" multiple onchange="for(const f of this.files)load(URL.createObjectURL(f))"><output></output>
${plot('01 · Longitudinal section', '380 481 2630 387', g, h)}
${plot('02 · Horizontal arrangement', '380 1340 2630 331', q, p)}
<h2>03 · Transverse checks</h2><p>Taylor section strip, individually centred. Compare relative flat heights and guide diameters. These cuts calibrate the envelope, so agreement here is not independent validation.</p>
<div class="sections"><svg viewBox="0 0 600 1262"><image class="D" x="-3130" y="-74.23" width="3858.56" height="1701.03"/>${cuts}</svg></div>
<script>
function layer(k,on){document.querySelectorAll(k).forEach(el=>el.style.visibility=on?'visible':'hidden')}
function load(url){
 const im=new Image(),status=document.querySelector('output')
 im.onerror=()=>status.textContent+=' Scan unavailable. Choose the original JPEG.'
 im.onload=()=>{
 const k=im.width===4066&&im.height===1792?'G':im.width===6238&&im.height===2750?'D':''
 if(k)document.querySelectorAll('.'+k).forEach(i=>i.setAttribute('href',url))
 status.textContent+=k?' '+k+' ready.':' Unexpected dimensions.'
 }
 im.src=url
}
function archive(){for(const suffix of ['.jpg','C.jpg.jpg'])load('https://www.uboatarchive.net/U-570/U-570GeneralPlan'+suffix)}
</script>`,
)
