// Regenerate the planning drawing from the same geometry inputs as the model.
import { writeFile } from 'node:fs/promises'
import { boat, stations, pressureAft, pressureForward } from '../src/config/dimensions.ts'
import { pressureSection, compartments } from '../src/interior/layout.ts'

const svg = [
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1480 700" width="1480" height="700" role="img" aria-labelledby="title description">
  <title id="title">Type VIIC dimensional study</title>
  <desc id="description">Side profile of the outer casing and tapered pressure body with six rooms with estimated division stations. Plan view compares the deck width and overall beam. Metres from midships.</desc>
  <rect width="1480" height="700" fill="#f5f7f6"/>
  <g font-family="Arial, sans-serif" fill="#193945">`,
]
const X = (x) => 740 + x * 20
const fmt = (n) => n.toFixed(2)
function text(x, y, value, size = 16, anchor = 'start', color = '#193945') {
  svg.push(
    `<text x="${fmt(x)}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}">${value}</text>`,
  )
}
function line(x1, y1, x2, y2, color = '#8ba0a6') {
  svg.push(`<path d="M${fmt(x1)} ${y1}L${fmt(x2)} ${y2}" stroke="${color}"/>`)
}
function band(rows, top, bottom, y, color, stroke) {
  const points = (set, fn) => set.map((row) => fmt(X(row[0])) + ',' + fmt(y - 20 * fn(row)))
  const shape = points(rows, top).concat(points(rows.toReversed(), bottom))
  svg.push(
    `<polygon points="${shape.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="1.5"/>`,
  )
}
text(69, 52, 'Type VIIC   /   Dimensional study', 32)
text(1411, 49, 'PHASE 4     •     PROVISIONAL     /     METRES', 16, 'end')
line(69, 78, 1411, 78)
text(69, 112, 'SIDE     /     Stern to bow')
text(
  1411,
  112,
  `Draught  ${fmt(boat.draught)} m     •     Pressure body  ${fmt(boat.pressureHull.length)} × ${fmt(boat.pressureHull.beam)} m`,
  16,
  'end',
)
band(
  stations,
  (r) => r[3],
  (r) => r[4],
  182,
  '#d2e1e5',
  '#32596a',
)
const rings = Array.from({ length: 203 }, (_, i) => {
  const x = i === 202 ? pressureForward : pressureAft + 0.25 * i
  const { centerY, radius } = pressureSection(x)
  return [x, centerY + radius, centerY - radius]
})
band(
  rings,
  (r) => r[1],
  (r) => r[2],
  182,
  '#4b8785',
  '#184d50',
)
svg.push('<path d="M50 182H1430" stroke="#2478a3" stroke-dasharray="6 4"/>')
const labels = [
  ['Aft torpedo space', 'Electric motors'],
  ['Diesels'],
  ['Galley', 'Aft quarters'],
  ['Control room'],
  ['Forward quarters', 'Radio'],
  ['Forward torpedoes'],
]
for (const [i, c] of compartments.entries()) {
  const x = X(c.aft),
    mid = X((c.aft + c.forward) / 2)
  line(x, 191, x, 361, '#9db8be')
  text(x, 386, fmt(c.aft), 15, 'middle')
  labels[i].forEach((name, j) => text(mid, 320 + j * 21, name, 14, 'middle'))
}
line(X(pressureForward), 191, X(pressureForward), 361)
text(X(pressureForward), 386, fmt(pressureForward), 15, 'middle')
text(69, 385, 'X from centre', 15)
line(69, 410, 1411, 410)
text(69, 446, 'PLAN     /     Deck inside overall beam')
text(1411, 446, `Length  ${fmt(boat.length)} m     •     Beam  ${fmt(boat.beam)} m`, 16, 'end')
band(
  stations,
  (r) => r[1],
  (r) => -r[1],
  534,
  '#d2e1e5',
  '#32596a',
)
band(
  stations,
  (r) => r[2],
  (r) => -r[2],
  534,
  '#fff',
  '#32596a',
)
line(69, 534, 1411, 534)
for (let x = -30; x <= 30; x += 5) {
  line(X(x), 607, X(x), 615)
  text(X(x), 637, String(x), 15, 'middle')
}
text(
  69,
  678,
  'Model stations only. Green shows the pressure envelope. Dashed line marks calm water. Fittings and appendages are omitted.',
  16,
)
svg.push('</g></svg>')
await writeFile('docs/dimensions.svg', svg.join('\n') + '\n')
