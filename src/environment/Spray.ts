import * as T from 'three'
import { presets, type Quality } from '../config/settings.ts'
import type { DiveController } from '../simulation/DiveController.ts'
import type { Waterline } from './Waterline.ts'

// Fixed-size pool shared by short-lived spray and rising entrained bubbles.
// Positions are relative to the travelling origin. Only new drops follow the hull.
export class Spray {
  private limit = presets.Medium.spray
  private credit = 0
  private position = new T.BufferAttribute(new Float32Array(presets.High.spray * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  private style = new T.BufferAttribute(new Float32Array(presets.High.spray * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  private drops = Array.from({ length: presets.High.spray }, () => ({
    life: 0,
    age: 0,
    vz: 0,
    vy: 0,
    vx: 0,
    size: 0,
    bubble: false,
  }))
  private geometry = new T.BufferGeometry()
    .setAttribute('position', this.position)
    .setAttribute('style', this.style)
  private material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { wet: { value: 0 }, scale: { value: 1 } },
    vertexShader: `
      attribute vec3 style;
      varying float opacity,seed;
      uniform float wet,scale;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        seed=fract(float(gl_VertexID)*.618034);
        opacity=style.y*mix(1.-wet,wet,style.z)*smoothstep(0.,2.,-p.z);
        gl_PointSize=clamp(style.x*scale/max(1.,-p.z),1.,48.);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader: `
      varying float opacity,seed;
      uniform float wet;
      void main(){
        vec2 q=gl_PointCoord-.5;
        float f=max(0.,1.-4.*dot(q,q));
        // Break up the mist into spray without allocating a texture per drop.
        float specks=fract(sin(dot(floor(q*15.),vec2(12.9898,78.233))+seed)*43758.5453);
        f*=.55+.76*smoothstep(.54,.91,specks);
        gl_FragColor=vec4(mix(vec3(.95,.99,1.),vec3(.55,.9,.96),wet),opacity*f*f);
      }`,
  })
  readonly mesh = new T.Points(this.geometry, this.material)
  constructor() {
    this.mesh.frustumCulled = false
    this.mesh.onBeforeRender = (renderer) => {
      this.material.uniforms.scale.value = renderer.domElement.height * 1.95
    }
  }
  quality(q: Quality) {
    this.limit = presets[q].spray
    for (let i = this.limit; i < this.drops.length; i++) this.drops[i].life = 0
  }
  update(sim: DiveController, line: Waterline, dt: number, wet: number) {
    this.mesh.position.x = sim.x
    this.material.uniforms.wet.value = wet
    const rand = Math.random
    this.credit = sim.depth > 14 ? 0 : Math.min(this.limit, this.credit + this.limit * dt * 1.6)
    let last = 0
    for (let i = 0; i < this.limit; i++) {
      const drop = this.drops[i]
      if (drop.age >= drop.life && this.credit >= 1) {
        this.credit--
        const front = rand() < 0.42
        const u = front
          ? 0.939 + 0.045 * rand()
          : sim.busy && rand() < 0.32
            ? 0.46 + 0.105 * rand()
            : rand()
        const { x, y: edge, z: active, w: churn } = line.points[Math.floor(line.points.length * u)]
        if (rand() > active * (front ? 0.94 : 0.075) + churn) {
          this.style.setY(i, 0)
          continue
        }
        const side = rand() < 0.5 ? -1 : 1
        drop.age = 0
        drop.bubble = rand() < 0.16 + 0.31 * churn
        drop.vy = drop.bubble ? 0.38 + rand() : 1.27 + rand() * (2.5 + 2.4 * churn)
        drop.vz = side * (0.45 + rand() * (front ? 2.4 : 1.35))
        drop.vx = sim.speed * (0.15 + 0.45 * rand())
        drop.size = (0.036 + rand() ** 2 * 0.235) * (1 + 0.62 * churn)
        drop.life = drop.bubble ? 1 + rand() : 0.2 * drop.vy + 0.08
        this.position.setXYZ(
          i,
          x + rand() * 0.4,
          drop.bubble ? -0.54 : front ? 0.38 : 0.18,
          side * (edge + 0.18 * rand()),
        )
      }
      if (drop.age >= drop.life) {
        this.style.setY(i, 0)
        continue
      }
      const step = drop.age === 0 ? rand() * Math.min(dt, drop.life) : dt
      drop.age += step
      const h = this.position.getY(i) + step * (drop.vy - (drop.bubble ? 0 : 4.905 * step))
      drop.vy -= drop.bubble ? 0 : 9.81 * step
      this.position.setXYZ(
        i,
        this.position.getX(i) + (drop.vx - sim.speed) * step,
        h,
        this.position.getZ(i) + drop.vz * step,
      )
      const alpha = Math.max(0, 1 - drop.age / drop.life)
      this.style.setXYZ(
        i,
        drop.size * (1.6 - alpha),
        alpha * (drop.bubble ? 0.42 : 1.18),
        Number(drop.bubble),
      )
      last = i + 1
    }
    this.geometry.setDrawRange(0, last)
    this.mesh.visible = last > 0
    this.position.needsUpdate = this.style.needsUpdate = true
  }
  dispose() {
    this.geometry.dispose()
    this.material.dispose()
  }
}

// A repeating volume of suspended flecks gives a stationary orbit parallax.
export function suspended() {
  const position = new T.BufferAttribute(
    Float32Array.from({ length: presets.High.motes * 3 }, () => Math.random() - 0.5),
    3,
  )
  const mesh = new T.Points(
    new T.BufferGeometry().setAttribute('position', position),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { travel: { value: 0 }, wet: { value: 0 }, time: { value: 0 } },
      vertexShader: `
      uniform float travel, wet,time;
      varying float alpha;
      void main(){
        vec3 local=position*vec3(124.,48.,104.);
        local.x=mod(local.x-travel+62.,124.)-62.;
        local.y+=.31*sin(time*.53+position.z*66.);
        vec4 p=modelViewMatrix*vec4(local,1.);
        alpha=wet*.38*(1.-smoothstep(38.,61.,abs(local.x)))*(1.-smoothstep(22.,92.,-p.z))*smoothstep(1.,6.,-p.z);
        gl_PointSize=clamp(54./max(1.,-p.z),1.,5.);
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader: `
      varying float alpha;
      void main(){gl_FragColor=vec4(.63,.89,.96,alpha*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`,
    }),
  )
  mesh.frustumCulled = false
  return mesh
}
