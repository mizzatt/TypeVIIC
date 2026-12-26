import * as T from 'three'
import { boat } from '../config/dimensions.ts'
import { dive } from '../config/settings.ts'
import type { DiveController } from '../simulation/DiveController.ts'

// One sparse, distance-driven cloud shared by the two screws.
export function screwWash() {
  const seeds = Array.from({ length: 192 }, (_, i) => [
    i % 2 ? 1 : -1,
    (i * 0.61803) % 1,
    (i * 0.41421) % 1,
  ])
  const geometry = new T.BufferGeometry().setAttribute(
    'position',
    new T.Float32BufferAttribute(seeds.flat(), 3),
  )
  const uniforms = {
    travel: { value: 0 },
    strength: { value: 0 },
    halfSpan: { value: boat.shaftOffset },
  }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      uniform float travel, strength, halfSpan;
      varying float alpha;
      void main(){
        float t=fract(position.y+travel);
        float a=position.z*6.283+2.6*t;
        float r=.22+.48*fract(position.z*37.)+.15*t;
        vec3 pt=vec3(-.28-6.*t, r*sin(a)+.36*t*t, position.x*(halfSpan+r*cos(a)));
        vec4 eye=modelViewMatrix*vec4(pt,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(18./max(1.,-eye.z),1.,5.);
        alpha=strength*smoothstep(0.,.08,t)*(1.-t)*(1.-smoothstep(9.,34.,-eye.z));
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){gl_FragColor=vec4(.55,.84,.9,alpha*(1.-smoothstep(.06,.5,length(gl_PointCoord-.5))));}
    `,
  })
  geometry.boundingSphere = new T.Sphere(new T.Vector3(-3, 0, 0), 4.6)
  const mesh = new T.Points(geometry, material)
  mesh.position.set(boat.propellerX, boat.propellerY, 0)
  return {
    mesh,
    update(sim: DiveController, eyeY: number) {
      mesh.visible = eyeY < 0
      uniforms.travel.value = (sim.distance / 6) % 1
      uniforms.strength.value =
        0.42 * (sim.speed / dive.speeds.Surface) * T.MathUtils.smoothstep(-eyeY, 0, 1)
    },
  }
}
