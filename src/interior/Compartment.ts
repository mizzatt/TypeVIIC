import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Parts, type Point } from '../submarine/parts.ts'
import type { Block, Level } from './layout.ts'

export const c = {
  enamel: 0xcccbb8,
  rib: 0x92988b,
  sage: 0x677c74,
  casing: 0x485f5b,
  iron: 0x343e40,
  black: 0x1d2325,
  nickel: 0xa6aaa2,
  brass: 0xb99859,
  deck: 0x737b78,
  oak: 0x885738,
  trim: 0x503526,
  planks: 0x986c47,
  canvas: 0x99917e,
  linen: 0xd5cfb6,
  leather: 0x57372d,
  lamp: 0xffe7bb,
  edge: 0xd9deb2,
  face: 0xe2ddc5,
  red: 0x8b4133,
}

// Bake a small contact mask once from the same footprints that constrain walking.
function contacts(blocks: Block[]) {
  const w = 1024,
    h = 96,
    bytes = new Uint8Array(w * h).fill(255)
  for (const b of blocks) {
    if (b.level !== 'hull') continue
    const x = (b.x + 25.6) * 20,
      z = (b.z + 2.4) * 20,
      l = b.length * 10,
      a = b.width * 10
    for (let i = Math.floor(x - l - 9); i < x + l + 9; i++)
      for (let j = Math.floor(z - a - 9); j < z + a + 9; j++) {
        const d = Math.hypot(Math.max(0, Math.abs(i - x) - l), Math.max(0, Math.abs(j - z) - a))
        bytes[j * w + i] = Math.min(bytes[j * w + i], 255 - 147 * Math.exp(-0.34 * d))
      }
  }
  const map = new T.DataTexture(bytes, w, h, T.RedFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Grain follows the local joinery. Keep sea fog and exterior shaders off this layer.
function finish(color: number, mask?: T.DataTexture) {
  const metal = [c.nickel, c.brass, c.deck, c.iron].includes(color)
  const timber = [c.oak, c.trim, c.planks].includes(color)
  const mat = new T.MeshStandardMaterial({
    color,
    fog: false,
    side: T.DoubleSide,
    roughness: metal ? 0.43 : timber ? 0.53 : 0.71,
    metalness: metal ? 0.46 : 0.08,
    emissive: color === c.lamp ? c.lamp : color === c.edge ? 0x393e26 : 0,
  })
  const grain = timber
    ? `
    float a=p.z*91.+p.y*78.+sin(p.x*3.+p.y*11.)*.85;
    diffuseColor.rgb*=.93+.047*sin(a)+.075*sin(a*3.1+sin(a*.31));
  `
    : color === c.deck
      ? `
    vec2 grid=abs(fract(vec2(p.x+p.z,p.x-p.z)*18.)-.5);
    diffuseColor.rgb*=1.-.22*step(grid.x,.12)*step(grid.y,.33);
  `
      : ''
  const shadow = mask
    ? `float occlusion=texture2D(footprints,p.xz/vec2(51.2,4.8)+.5).r;
    diffuseColor.rgb*=mix(occlusion,1.,smoothstep(-1.87,-1.26,p.y));`
    : ''
  mat.customProgramCacheKey = () => grain + shadow
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 p;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\np=position;')
    if (mask) s.uniforms.footprints = { value: mask }
    s.fragmentShader =
      'uniform sampler2D footprints; varying vec3 p;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      diffuseColor.rgb*=.96+.065*fract(sin(dot(floor(p*490.),vec3(.172,4.25,1.77)))*1635.);
      ${shadow}
      ${grain}`,
      )
  }
  return mat
}

export class Compartment extends Parts {
  blocks: Block[] = []
  block(x: number, z: number, length: number, width: number, level: Level = 'hull') {
    this.blocks.push({ x, z, length, width, level })
  }
  round(color: number, at: Point, size: Point, r = 0.024) {
    this.add(color, new RoundedBoxGeometry(...size, 1, r), at)
  }
  axial(color: number, at: Point, r: number, length: number) {
    this.add(color, new T.CylinderGeometry(r, r, length, 32).rotateZ(Math.PI / 2), at)
  }
  rim(color: number, at: Point, r: number, tube: number) {
    this.add(color, new T.TorusGeometry(r, tube, 8, 40).rotateY(Math.PI / 2), at)
  }
  batch() {
    const map = this.blocks.length ? contacts(this.blocks) : undefined
    const group = this.finish((color) => finish(color, map))
    if (map) group.userData.mask = map
    group.traverse((o) => {
      o.layers.set(1)
      o.castShadow = o.receiveShadow = false
    })
    return group
  }
}
