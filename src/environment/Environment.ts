import * as T from 'three'
import { ocean, presets, type Quality } from '../config/settings'
import { createSky } from './sky'
import { createWater, waterGrid } from './ocean'
import { noiseTexture } from './noise'

export class Environment {
  private light = new T.DirectionalLight()
  private ambient = new T.HemisphereLight(0xe8f4ff, 0x688996)
  private fog = new T.FogExp2(0xdde5e7, ocean.airFog)
  private uniforms = {
    time: { value: 0 },
    depth: { value: 0 },
    wet: { value: 0 },
    swell: { value: ocean.swell },
    field: { value: noiseTexture() },
    sun: { value: new T.Vector3(...ocean.sun).normalize() },
    layers: { value: presets.Medium.layers },
  }
  private water = createWater(this.uniforms, presets.Medium.mesh)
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
    scene.add(this.water, createSky(this.uniforms), this.light, this.light.target, this.ambient)
  }
  quality(level: Quality) {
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
  update(time: number, depth: number, cameraHeight: number) {
    const wet = 1 - T.MathUtils.smoothstep(cameraHeight, -0.6, 0.6)
    const dark = T.MathUtils.smoothstep(depth, 0, 38)
    this.uniforms.time.value = time
    this.uniforms.wet.value = wet
    this.uniforms.depth.value = depth
    this.light.target.position.y = -depth
    this.light.position
      .copy(this.uniforms.sun.value)
      .lerp(new T.Vector3(-0.27, 0.86, 0.43), dark)
      .multiplyScalar(80)
      .add(this.light.target.position)
    this.light.color.set(0xffebcc).lerp(new T.Color(0x92eeff), dark)
    this.ambient.color.set(0xe8f4ff).lerp(new T.Color(0x91deff), dark)
    this.ambient.groundColor.set(0x688996).lerp(new T.Color(0x246587), dark)
    this.light.intensity = 3.25 - dark * 0.56
    this.ambient.intensity = 1.88 + dark * 0.72
    this.fog.color.set(0xdde5e7).lerp(new T.Color(0x11536c), wet)
    this.fog.density = T.MathUtils.lerp(ocean.airFog, ocean.waterFog, wet)
  }
  dispose() {
    this.uniforms.field.value.dispose()
    this.light.shadow.dispose()
  }
}
