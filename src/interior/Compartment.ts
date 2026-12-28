import { printed } from './print.ts'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Parts, type Point } from '../submarine/parts.ts'
import type { Block, Level } from './layout.ts'

export const c = {
  sack: 0xb89563,
  blanket: 0x495660,
  ticking: 0xb0a492,
  navy: 0x31404a,
  rope: 0xc4aa78,
  cured: 0x73372b,
  skin: 0xb38148,
  tin: 0x889193,
  straw: 0xd3b178,
  board: 0x926641,
  bronze: 0x9e7844,
  shell: 0x516062,
  chalk: 0xc8c9bb,
  enamel: 0xb7b49e,
  rib: 0x83867b,
  sage: 0x677c74,
  casing: 0x485f5b,
  iron: 0x343e40,
  black: 0x1d2325,
  nickel: 0xa6aaa2,
  brass: 0xb99859,
  deck: 0x737b78,
  oak: 0x70432a,
  trim: 0x503526,
  planks: 0x885934,
  canvas: 0x99917e,
  linen: 0xd5cfb6,
  leather: 0x57372d,
  lamp: 0xffdaa2,
  edge: 0xd9deb2,
  face: 0xe2ddc5,
  copper: 0xb1734e,
  insulation: 0x292a25,
  rubber: 0x191917,
  glass: 0x243839,
  wool: 0x666a61,
  red: 0x813326,
  casting: 0x43514d,
  zinc: 0x747c79,
  paper: 0xc6b995,
  dial: 0xede1cb,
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
  const metal = [
    c.nickel,
    c.brass,
    c.deck,
    c.iron,
    c.copper,
    c.zinc,
    c.tin,
    c.bronze,
    c.shell,
  ].includes(color)
  const timber = [c.oak, c.trim, c.planks, c.board].includes(color)
  const mat = new T.MeshStandardMaterial({
    color: color === c.dial || color === c.paper ? 0xffffff : color,
    map: color === c.dial || color === c.paper ? printed(color === c.dial) : null,
    fog: false,
    side: T.DoubleSide,
    roughness:
      color === c.glass
        ? 0.16
        : metal
          ? 0.355
          : timber
            ? 0.49
            : [c.canvas, c.linen, c.wool, c.sack, c.ticking, c.blanket, c.navy, c.rope].includes(
                  color,
                )
              ? 0.95
              : 0.625,
    metalness: metal ? 0.54 : color === c.casting ? 0.27 : 0.035,
    emissive: color === c.lamp ? c.lamp : color === c.edge ? 0x393e26 : 0,
  })
  if (mat.map) mat.addEventListener('dispose', () => mat.map?.dispose())
  const grain = timber
    ? `
    float a=p.z*96.+p.y*121.+sin(p.x*3.+p.y*11.)*1.67+sin(p.z*30.+p.x*4.)*.78;
    diffuseColor.rgb*=.93+.047*sin(a)+.075*sin(a*3.1+sin(a*.31));
  `
    : [c.wool, c.canvas, c.linen].includes(color)
      ? `
        diffuseColor.rgb*=.92+.045*sin(260.*p.x)*cos(320.*(p.y+p.z))+.045*sin(p.x*20.+sin(p.z*21.)+p.y*36.);
      `
      : color === c.deck
        ? `
    vec2 grid=abs(fract(vec2(p.x+p.z,p.x-p.z)*18.)-.5);
    float mark=step(grid.x,.12)*step(grid.y,.33);
    float wear=(1.-smoothstep(.04,.72,abs(p.z)))*.14;
    float oil=step(p.x,-7.5)*smoothstep(.23,.48,abs(p.z))*(.12+.09*sin(p.z*31.+sin(7.*p.x)));
    diffuseColor.rgb*=.91-.26*mark+wear-oil;
  `
        : ''
  const shadow = mask
    ? `float occlusion=texture2D(footprints,p.xz/vec2(51.2,4.8)+.5).r;
    diffuseColor.rgb*=mix(occlusion,1.,smoothstep(-1.87,-1.26,p.y));`
    : ''
  const steel = [c.enamel, c.rib, c.casing, c.sage, c.casting, c.zinc, c.deck, c.chalk].includes(
    color,
  )
  const cloth = [c.wool, c.linen, c.canvas, c.sack, c.ticking, c.blanket, c.navy, c.rope].includes(
    color,
  )
  const finishNoise = timber
    ? `
    float rings=sin(178.*(p.z+p.y)+4.*sin(p.x*1.7+p.z*11.)+sin(28.*p.y+p.x*7.));
    relief+=.64*rings;
    diffuseColor.rgb*=.915+.094*rings+.072*cloud;
  `
    : cloth
      ? `
    float weave=cos(430.*p.x)*sin(520.*(p.z+p.y));
    relief+=.5*weave;
    if(p.x>5.4) diffuseColor.rgb*=.98+.074*weave+.08*(grainFine-.5);
    diffuseColor.rgb*=.91+.085*cloud;
  `
      : steel
        ? `
    float streak=cloud*.49+valueNoise(p.xz*31.+p.y*2.1)*.51;
    diffuseColor.rgb*=.84+.15*streak+.075*grainFine;
    relief*= ${color === c.casting ? '1.45' : '.63'};
  `
        : metal
          ? `
    diffuseColor.rgb*=.86+.17*cloud+.14*grainFine;
    relief*=.36;
  `
          : 'relief*=.12;'
  const accent =
    color === c.board
      ? `
     float track=1.-smoothstep(.08,.31,abs(p.z));
     float fibre=sin(425.*p.z+11.*sin(1.3*p.x+24.*p.z)+cloud*2.);
     diffuseColor.rgb*=.79+track*.18+.088*fibre+.18*cloud;
     relief+=fibre*.39;
  `
      : color === c.ticking
        ? `
     diffuseColor.rgb*=.78+.22*smoothstep(.04,.11,abs(fract(p.z*32.+.15*cloud)-.5));
  `
        : color === c.shell
          ? `
     diffuseColor.rgb*=.79+.21*cloud+.062*sin(p.x*412.);
  `
          : ''
  mat.customProgramCacheKey = () =>
    grain + shadow + finishNoise + accent + Boolean(mat.userData.field)
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 p;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\np=position;')
    if (mask) s.uniforms.footprints = { value: mask }
    const field = mat.userData.field
    if (field) s.uniforms.habitat = { value: field }
    const shade = field
      ? `
      vec3 facing=normalize(localN)*(gl_FrontFacing?1.:-1.);
      vec3 fieldUV=(p+vec3(26.,4.8,2.5)+.106*facing)/vec3(51.,8.,5.);
      float occlusion3=texture(habitat,fieldUV).r;
      diffuseColor.rgb*=mix(1.06,.32,smoothstep(.065,.58,occlusion3));
    `
      : ''
    s.vertexShader =
      'varying vec3 localN;\n' + s.vertexShader.replace('p=position;', 'p=position; localN=normal;')
    s.fragmentShader =
      `uniform sampler2D footprints; varying vec3 p; varying vec3 localN;
      uniform highp sampler3D habitat;
      float hash21(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float valueNoise(vec2 uv){
        vec2 a=floor(uv),b=fract(uv); b=b*b*(3.-2.*b);
        return mix(mix(hash21(a),hash21(a+vec2(1,0)),b.x),mix(hash21(a+vec2(0,1)),hash21(a+1.),b.x),b.y);
      }
      ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 uvFinish=p.xy+vec2(.62,-.87)*p.z;
      float cloud=valueNoise(uvFinish*5.)*.65+valueNoise(uvFinish*24.)*.35;
      float grainFine=valueNoise(uvFinish*264.);
      float relief=grainFine+.52*valueNoise(uvFinish*74.);
      ${finishNoise}
      ${accent}
      ${shade}
      float patina=sin(9.*p.x+4.*sin(p.z*9.))*cos(12.*p.y+sin(24.*p.z));
      diffuseColor.rgb*=.965+.045*patina;
      ${shadow}
      ${grain}`,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.14*(cloud-.5)+.12*(grainFine-.5),.12,.98);
    `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      vec3 slope=vec3(dFdx(relief),dFdy(relief),0.);
      normal=normalize(normal-.076*(slope-dot(normal,slope)*normal));
    `,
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
    this.add(
      color,
      new T.CylinderGeometry(r, r, length, r > 0.2 ? 56 : 28).rotateZ(Math.PI / 2),
      at,
    )
  }
  rim(color: number, at: Point, r: number, tube: number) {
    this.add(color, new T.TorusGeometry(r, tube, 10, 56).rotateY(Math.PI / 2), at)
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
