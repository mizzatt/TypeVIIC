import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'
import { casingFlare } from './access.ts'

const { bridge, access, screen } = boat
const { top, platform, beam, front } = bridge
const deck = section(1)[3]

// Half-plan from the aft edge of the screen to a round nose. Offsets
// follow the surface normal so the flanges also project at the stem.
const V = T.Vector2
const shoulder = new T.CubicBezierCurve(
  new V(access.screenX, access.screenZ),
  new V(1.37, 1.076),
  new V(1.73, beam / 2),
  new V(2.25, beam / 2),
)
const face = new T.CubicBezierCurve(
  shoulder.v3,
  new V(3.49, beam / 2),
  new V(front, 0.72),
  new V(front, 0),
)
const outline = [...shoulder.getPoints(12), ...face.getPoints(32).slice(1)]
const offsets = outline.map((_, i) => {
  if (i === 0) return new V(0, 1)
  if (i === outline.length - 1) return new V(1, 0)
  const t = outline[i + 1]
    .clone()
    .sub(outline[i - 1])
    .normalize()
  return new V(-t.y, t.x)
})
const after = [
  [bridge.aft, 0],
  [-2.25, 0.34],
  [-1.7, 0.48],
  [-0.7, 0.56],
  [0, access.neckHalfWidth],
  [0.7, access.neckHalfWidth],
]
const plan = [...after, ...outline.map((v) => v.toArray())]
export const floorPlan = [
  ...after,
  ...outline.map((v, i) => v.clone().addScaledVector(offsets[i], -screen.skin).toArray()),
]

function sweep(m: Parts, s: number, profile: (x: number) => number[][]) {
  const rows = outline.map(({ x, y: z }, i) =>
    profile(x).map(([height, out]): Point => [
      x + out * offsets[i].x,
      height,
      s * (z + out * offsets[i].y),
    ]),
  )
  strip(m, s > 0 ? rows : rows.reverse(), p.bridge)
}

// A separate concave steel pressing below the screen. Fade it back
// into the casing at the grips, clear of the side transfers.
export function sprayDeflector(m: Parts) {
  for (const s of [-1, 1]) {
    sweep(m, s, (x) => {
      const reach =
        screen.sprayReach *
        (0.52 + 0.48 * T.MathUtils.smoothstep(x, 2.3, front)) *
        T.MathUtils.smoothstep(x, access.screenX, 1.47)
      const y = platform + 0.025
      const curve = Array.from({ length: 11 }, (_, j) => {
        const angle = (j * Math.PI) / 20
        return [y - screen.sprayRise * (1 - Math.sin(angle)), reach * (1 - Math.cos(angle)) - 0.004]
      })
      const underside = curve.map(([h, d]) => [h - screen.lip, d])
      return [...underside, ...curve.reverse()]
    })
  }
}

export function fairwater(m: Parts) {
  const base = platform - access.hatch.plate
  strip(
    m,
    after
      .filter(([x]) => x <= bridge.basketX)
      .map(([x, w]) => [
        [x, base, -w],
        [x, base, w],
      ]),
    p.bridge,
  )
  for (const s of [-1, 1]) {
    const body = plan.map(([x, w]): Point[] => [
      [x, x >= access.screenX ? platform : base, w * s],
      [x, platform - 0.15, w * s],
      [x, deck + 0.21, w * s * casingFlare(deck + 0.21, deck)],
      [x, deck - 0.05, w * s * casingFlare(deck - 0.05, deck)],
    ])
    strip(m, s > 0 ? body : body.reverse(), p.bridge)
    // Solid bulwark section including the distinct upper wind flange.
    const start = top - screen.windRise
    sweep(m, s, (x) => {
      const lip = screen.windReach * T.MathUtils.smoothstep(x, access.screenX, 1.4)
      return [
        [platform, 0],
        [start - 0.015, 0],
        [start, lip * 0.09],
        [top - 0.05, lip * 0.89],
        [top, lip],
        [top, lip - 0.022],
        [start + 0.012, -screen.skin],
        [platform, -screen.skin],
      ]
    })
    const rim = outline.map(({ x, y: z }, i): Point => {
      const out = screen.windReach * T.MathUtils.smoothstep(x, access.screenX, 1.4) - 0.018
      return [x + offsets[i].x * out, top - 0.008, s * (z + offsets[i].y * out)]
    })
    for (let i = 1; i < rim.length; i++) m.rod(p.plank, rim[i - 1], rim[i], 0.027)
    // Close the aft edge of the screen and transition into the narrower deck.
    const { screenX: x, screenZ: z } = access
    strip(
      m,
      [
        [
          [x, base, s * z],
          [x, top, s * z],
        ],
        [
          [x, base, s * (z - screen.skin)],
          [x, top, s * (z - screen.skin)],
        ],
      ],
      p.bridge,
    )
    strip(
      m,
      [
        [
          [0.7, base, s * access.neckHalfWidth],
          [0.7, platform, s * access.neckHalfWidth],
        ],
        [
          [x, platform, s * z],
          [x, platform, s * (z - screen.skin)],
        ],
      ],
      p.bridge,
    )
  }
  sprayDeflector(m)
}
