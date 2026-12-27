import * as T from 'three'
import { dive, immersionDepth, ocean, presets, type Quality } from '../config/settings'
import { createSky } from './sky'
import { createWater, waterGrid } from './ocean'
import { noiseTexture } from './noise'

import type { DiveController } from '../simulation/DiveController.ts'
import { Waterline } from './Waterline.ts'
import { Spray, suspended } from './Spray.ts'

export class Environment {
  private line = new Waterline()
  private spray = new Spray()
  private motes = suspended()
  private down = new T.Vector3(-0.27, 0.86, 0.43)
  private cyan = new T.Color(0x86dff4)
  private ground = new T.Color(0x175271)
  private sea = new T.Color(0x125872)
  private abyss = new T.Color(0x082a42)
  private light = new T.DirectionalLight()
  private ambient = new T.HemisphereLight(0xe8f4ff, 0x688996)
  private fog = new T.FogExp2(0xdde5e7, ocean.airFog)
  private uniforms = {
    time: { value: 0 },
    origin: { value: 0 },
    travel: { value: 0 },
    darkness: { value: 0 },
    profile: { value: this.line.profile },
    trail: { value: this.line.trail },
    sources: { value: this.line.sources },
    scope: { value: this.line.scope },
    phase: { value: 0 },
    wet: { value: 0 },
    swell: { value: ocean.swell },
    field: { value: noiseTexture() },
    sun: { value: new T.Vector3(...ocean.sun).normalize() },
    layers: { value: presets.Medium.layers },
  }
  private water = createWater(this.uniforms, presets.Medium.mesh)
  private sky = createSky(this.uniforms)
  constructor(scene: T.Scene) {
    scene.fog = this.fog
    Object.assign(this.light.shadow.camera, {
      left: -32,
      right: 32,
      bottom: -20,
      top: 20,
      near: 1,
      far: 151,
    })
    this.light.shadow.camera.updateProjectionMatrix()
    this.light.shadow.normalBias = 0.036
    this.light.shadow.bias = -0.00022
    scene.add(
      this.water,
      this.sky,
      this.spray.mesh,
      this.motes,
      this.light,
      this.light.target,
      this.ambient,
    )
  }
  quality(level: Quality) {
    this.spray.quality(level)
    this.motes.geometry.setDrawRange(0, presets[level].motes)
    const { mesh, shadows, layers } = presets[level]
    this.water.geometry.dispose()
    this.water.geometry = waterGrid(mesh)
    this.uniforms.layers.value = layers
    this.light.castShadow = !!shadows
    const shadow = this.light.shadow
    shadow.mapSize.set(shadows, shadows)
    shadow.map?.dispose()
    shadow.map = null
  }
  update(sim: DiveController, dt: number, cameraHeight: number) {
    const { time, x, y, distance, depth } = sim
    const smooth = T.MathUtils.smoothstep
    const wet = 1 - smooth(cameraHeight, -1, 1)
    const dark =
      0.45 * smooth(depth, 0, dive.depths.Submerged) +
      0.55 * smooth(depth, immersionDepth, dive.depths.Deep)
    const immersion = smooth(depth, 0, immersionDepth)
    this.water.position.x = this.sky.position.x = x
    this.line.update(sim, dt)
    this.spray.update(sim, this.line, dt, wet)
    this.motes.position.set(x, y, 0)
    this.motes.visible = wet > 0
    const dust = this.motes.material.uniforms
    dust.wet.value = wet * (1 - 0.5 * dark)
    dust.time.value = time
    dust.travel.value = distance % 124
    this.uniforms.time.value = time
    this.uniforms.origin.value = x
    this.uniforms.travel.value = distance
    this.uniforms.phase.value = this.line.fraction
    this.uniforms.wet.value = wet
    this.uniforms.darkness.value = dark
    this.light.target.position.set(x, y, 0)
    this.light.position
      .copy(this.uniforms.sun.value)
      .lerp(this.down, immersion)
      .multiplyScalar(80)
      .add(this.light.target.position)
    this.light.color.set(0xffebcc).lerp(this.cyan, immersion)
    this.ambient.color.set(0xe8f4ff).lerp(this.cyan, immersion)
    this.ambient.groundColor.set(0x688996).lerp(this.ground, immersion)
    this.light.intensity = 3.25 - 2.31 * dark
    this.ambient.intensity = 1.88 - 1.04 * dark
    this.fog.color
      .copy(this.sea)
      .lerp(this.abyss, dark)
      .lerp(this.air, 1 - wet)
    this.fog.density = T.MathUtils.lerp(ocean.airFog, ocean.waterFog * (0.74 + 0.6 * dark), wet)
  }
  private air = new T.Color(0xdde5e7)
  dispose() {
    this.line.dispose()
    this.spray.dispose()
    this.motes.geometry.dispose()
    this.motes.material.dispose()
    this.uniforms.field.value.dispose()
    this.light.shadow.dispose()
  }
}
