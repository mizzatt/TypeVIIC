import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
export const paint = {
  steel: 0x728086,
  bridge: 0x98a4a7,
  rail: 0x4c585d,
  trim: 0x39444a,
  hole: 0x0f171b,
  deck: 0x514d45,
  plank: 0x665f53,
  black: 0x24292c,
  bronze: 0x9b7442,
  silver: 0xbcc5c4,
  hull: 0x7a878a,
}

// Batch static pieces by finish. The geometry remains independently authored.
export class Parts {
  private groups = new Map<number, T.BufferGeometry[]>()
  add(color: number, geometry: T.BufferGeometry, at: Point = [0, 0, 0]) {
    geometry.translate(...at)
    if (!this.groups.has(color)) this.groups.set(color, [])
    this.groups.get(color)!.push(geometry)
  }
  box(c: number, p: Point, size: Point, yaw = 0) {
    this.add(c, new T.BoxGeometry(...size).rotateY(yaw), p)
  }
  rod(c: number, a: Point, b: Point, r: number, end = r, sides = 8) {
    const start = new T.Vector3(...a),
      v = new T.Vector3(...b).sub(start)
    const shape = new T.CylinderGeometry(end, r, v.length(), sides)
    shape.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()),
    )
    this.add(c, shape, start.lerp(new T.Vector3(...b), 0.5).toArray())
  }
  post(c: number, x: number, y: number, z: number, h: number, r: number, end = r, sides = 16) {
    this.rod(c, [x, y, z], [x, y + h, z], r, end, sides)
  }
  ring(c: number, p: Point, r: number, tube: number) {
    this.add(c, new T.TorusGeometry(r, tube, 6, 32).rotateX(Math.PI / 2), p)
  }
  finish() {
    const group = new T.Group()
    for (const [color, geometries] of this.groups) {
      const geometry = mergeGeometries(geometries)
      const material = new T.MeshPhongMaterial({
        color,
        specular: 0x252929,
        shininess: 38,
        side: T.DoubleSide,
      })
      if ([paint.steel, paint.bridge, paint.hull].includes(color)) {
        material.onBeforeCompile = (s) => {
          s.vertexShader =
            'varying vec3 local;\n' +
            s.vertexShader.replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\nlocal=position;',
            )
          s.fragmentShader =
            'varying vec3 local;\n' +
            s.fragmentShader.replace(
              '#include <color_fragment>',
              `
            #include <color_fragment>
            float grain = fract(sin(dot(floor(local.xy*vec2(29.,2.)),vec2(12.9898,78.233)))*43758.5453);
            diffuseColor.rgb *= .88 + .16*grain;
            ${
              color === paint.hull
                ? `
            float boot = smoothstep(.36,.39,local.y);
            diffuseColor.rgb *= mix(vec3(.18,.21,.23),vec3(1.),boot);
            diffuseColor.rgb *= .81+.19*smoothstep(.0,.014,fract(local.x*.56));
            diffuseColor.rgb *= 1.-.35*exp(-abs(local.y-.2)*6.);
            `
                : ''
            }
          `,
            )
        }
        material.customProgramCacheKey = () => String(color)
      }
      const mesh = new T.Mesh(geometry, material)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
      geometries.forEach((g) => g.dispose())
    }
    return group
  }
}
