import * as T from 'three'
import { ocean } from '../config/settings'
import { atmosphere } from './sky'

// A single grid with more samples close to the boat than near the horizon.
export function waterGrid(count: number) {
  const g = new T.PlaneGeometry(2, 2, count, count).rotateX(-Math.PI / 2)
  const pos = g.attributes.position
  const stretch = (u: number) => 46 * u + (ocean.radius - 46) * u ** 9
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, stretch(pos.getX(i)), 0, stretch(pos.getZ(i)))
  return g
}

export function createWater(uniforms: Record<string, T.IUniform>, count: number) {
  return new T.Mesh(
    waterGrid(count),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `
      varying vec3 world;
      uniform float time, swell;
      void main(){
        world=position;
        vec2 p=position.xz;
        world.y=swell*(sin(dot(p,vec2(.44,.61))+time*.94)
          +.53*sin(dot(p,vec2(-.79,1.08))+time*1.37)
          +.26*sin(dot(p,vec2(1.6,1.95))-time*1.8));
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
      fragmentShader:
        atmosphere +
        `
      uniform int layers;
      uniform float swell;
      void main(){
        vec2 p=world.xz;
        vec3 eye=cameraPosition-world;
        float d=length(eye);
        vec3 v=eye/d;
        if(wet==1. && d>420.){gl_FragColor=vec4(deep(-v),1.);return;}
        vec2 ripple = vec2(.44,.61)*cos(dot(p,vec2(.44,.61))+time*.94)
          +vec2(-.42,.57)*cos(dot(p,vec2(-.79,1.08))+time*1.37)
          +vec2(.416,.507)*cos(dot(p,vec2(1.6,1.95))-time*1.8);
        vec2 grad=ripple*swell*(1.-.78*smoothstep(135.,345.,d));
        vec2 uv=(p+grad*.55)*vec2(.014,.023);
        mat2 rot=mat2(.82,.57,-.57,.82);
        float weight=.58;
        for(int i=0;i<4;i++){
          if(i>=layers) break;
          vec2 flow=vec2(.006,-.013)*time*float(i+1);
          vec2 detail=texture2D(field,uv+flow).rg-.5;
          grad+=weight*detail;
          uv=rot*uv*2.36;
          weight*=.84;
        }
        grad*=1.-.47*smoothstep(120.,360.,d);
        vec3 normal=normalize(vec3(-grad.x,1.,-grad.y));
        vec3 reflected=reflect(-v,normal);
        float fresnel=pow(1.-max(dot(normal,v),0.),4.);
        float light=max(dot(normal,sun),0.);
        vec3 base=mix(vec3(.018,.103,.16),vec3(.07,.373,.427),light*light+.09*world.y);
        vec3 color=mix(base,air(reflected),.035+.54*fresnel);
        float shine=max(0.,dot(reflected,sun));
        color+=vec3(1.,.94,.85)*(2.2*pow(shine,370.)+.56*pow(shine,19.));
        // Contact darkening and broken surface froth along the casing.
        float edge=abs(p.y)-2.95+2.95*pow(min(abs(p.x)/33.,1.2),2.8);
        float hull=(1.-smoothstep(29.,34.,abs(p.x)))*(1.-smoothstep(0.,5.,depth));
        color*=1.-.56*hull*(1.-smoothstep(-.1,2.7,edge+grad.x));
        float foam=texture2D(field,p*.064+time*.013).b*texture2D(field,p*.27-time*.024).b;
        color+=vec3(.65,.81,.81)*smoothstep(.31,.67,foam)*hull*(1.-smoothstep(.1,1.2,abs(edge+.15+grad.y)));
        color=mix(color,air(-v)*.93,1.-exp(-.00285*d));
        vec3 below=deep(-v)+vec3(.26,.36,.36)*pow(max(0.,-dot(normal,v)),4.)*exp(-.009*d);
        gl_FragColor=vec4(mix(color,below,wet),1.);
      }`,
    }),
  )
}
