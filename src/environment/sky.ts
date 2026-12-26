import * as T from 'three'
import { ocean } from '../config/settings'

export const atmosphere = `
uniform float time, wet, origin, darkness;
uniform sampler2D field;
uniform vec3 sun;
varying vec3 world;
vec3 air(vec3 dir) {
  float y = max(0.,dir.y);
  float s = max(0.,dot(dir,sun));
  vec3 blue = mix(vec3(.91,.922,.916),vec3(.18,.43,.66),pow(1.-exp(-6.*y),.73));
  return blue + vec3(.28,.20,.115)*pow(s,6.) + vec3(1.,.89,.64)*pow(s,560.);
}
vec3 deep(vec3 dir) {
  float u=smoothstep(-.54,.32,dir.y);
  vec3 sea=mix(vec3(.008,.047,.094),vec3(.075,.55,.648),u*u);
  // Refracted sunlight, fixed in world space as the camera orbits.
  vec2 plane=dir.xz/(1.45-dir.y);
  float ray=texture2D(field,plane*.47+time*.00085).b;
  float streak=texture2D(field,plane*1.9-time*.0016).b;
  float glow=pow(max(0.,dot(dir,normalize(vec3(-.59,.28,-.78)))),6.);
  return mix(1.,.31,darkness)*(sea+vec3(.18,.43,.42)*u*glow*(.13+.52*ray*ray+.18*streak));
}
`
export function createSky(uniforms: Record<string, T.IUniform>) {
  return new T.Mesh(
    new T.SphereGeometry(ocean.skyRadius, 40, 24),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `
      varying vec3 world;
      void main(){
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:
        atmosphere +
        `
      float cloud(vec2 p) {return texture2D(field,p).b;}
      void main(){
        vec3 dir=normalize(world-cameraPosition+vec3(origin,0.,0.));
        if(wet==1.){gl_FragColor=vec4(deep(dir),1.);return;}
        vec3 color=air(dir);
        vec2 p=dir.xz*.031/(max(dir.y,.0)+.038);
        p.x+=.00065*time;
        float n=.48*cloud(p)+.25*cloud(p*2.15)+.15*cloud(p*4.5)+.08*cloud(p*10.)+.04*cloud(p*26.);
        float coverage=smoothstep(.41,.71,n)*smoothstep(.0,.057,dir.y);
        color=mix(color,mix(vec3(.8,.845,.879),vec3(1.,.98,.93),smoothstep(.5,.76,n)),coverage*.88);
        gl_FragColor=vec4(mix(color,deep(dir),wet),1.);
      }`,
    }),
  )
}
