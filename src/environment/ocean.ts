import { waves } from './swell.ts'
import * as T from 'three'
import { ocean } from '../config/settings'
import { boat } from '../config/dimensions'
import { atmosphere } from './sky'

// A single grid with more samples close to the boat than near the horizon.
export function waterGrid(count: number) {
  const g = new T.PlaneGeometry(2, 2, count, count).rotateX(-Math.PI / 2)
  const pos = g.attributes.position
  const stretch = (u: number) => 46 * u + (ocean.radius - 46) * u ** 9
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, stretch(pos.getX(i)), 0, stretch(pos.getZ(i)))
  return g
}

// The grid follows the boat. Wave phase and texture coordinates stay at sea.
const interaction = `
uniform float swell,travel,phase;
uniform sampler2D profile,trail;
uniform vec2 scope;
uniform vec4 sources;
const float halfHull=${boat.length / 2};
vec4 contact(vec2 p){
  vec4 sampleData=texture2D(profile,vec2(.5+.5*p.x/halfHull,.5));
  sampleData.r*=255./64.;
  sampleData.gba*=1.-smoothstep(halfHull-.5,halfHull+.06,abs(p.x));
  return sampleData;
}
float band(float a,float width){return 1.-smoothstep(0.,width,abs(a));}
vec3 waves(vec2 p){
  p.x+=travel;
  return vec3(${waves.map(([x, z, t]) => `dot(p,vec2(${x},${z}))+time*(${t})`).join(',')});
}
float crest(vec2 p,vec4 hull){
  float back=halfHull-p.x;
  float z=abs(p.y);
  float bow=band(z-max(.0,back*.36),1.42)*smoothstep(-1.,1.,back)*exp(-.074*max(0.,back))*sources.x;
  float side=band(z-hull.r,1.27)*hull.g;
  return bow*.51+side*(.105+.29*hull.b+.11*hull.a);
}
`
export function createWater(uniforms: Record<string, T.IUniform>, count: number) {
  const water = new T.Mesh(
    waterGrid(count),
    new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      transparent: true,
      forceSinglePass: true,
      vertexShader:
        `
    varying vec3 world;
    uniform float time;
    ` +
        interaction +
        `
    void main(){
      world=position;
      vec2 p=position.xz;
      world.y=swell*dot(sin(waves(p)),vec3(${waves.map((w) => w[3].toFixed(2)).join(',')}))+crest(p,contact(p));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
    }`,
      fragmentShader:
        atmosphere +
        interaction +
        `
    uniform int layers;
    vec4 past(float back){
      return mix(sources,texture2D(trail,vec2((back-phase+.5)/192.,.5)),smoothstep(0.,2.,back));
    }
    void main(){
      vec2 p=world.xz;
      vec3 eye=cameraPosition-vec3(origin,0.,0.)-world;
      float d=length(eye);
      vec3 v=eye/d;
      if(wet==1. && d>420.){gl_FragColor=vec4(deep(-v),1.);return;}
      vec3 w=cos(waves(p));
      vec2 ripple=vec2(.44,.61)*w.x+vec2(-.42,.57)*w.y+vec2(.416,.507)*w.z;
      vec2 grad=ripple*swell*(1.-.78*smoothstep(135.,345.,d));
      vec2 sea=p+vec2(travel,0.);
      vec2 uv=(sea+grad*.55)*vec2(.014,.023);
      mat2 rot=mat2(.82,.57,-.57,.82);
      float weight=.58;
      for(int i=0;i<4;i++){
        if(i>=layers) break;
        vec2 flow=vec2(.006,-.013)*time*float(i+1);
        grad+=weight*(texture2D(field,uv+flow).rg-.5);
        uv=rot*uv*2.36;
        weight*=.84;
      }
      grad*=1.-.47*smoothstep(120.,360.,d);
      float foam=0.,shadow=0.,wash=0.;
      if(abs(p.y)<48. && p.x<36. && p.x> -206.){
        vec4 hull=contact(p);
        float z=abs(p.y);
        float edge=z-hull.r;
        vec3 noise=texture2D(field,sea*.025+time*.007).rgb;
        float fleck=texture2D(field,sea*.13-time*.019+noise.rg*.04).b;
        float broken=(noise.b-.5)*1.25+grad.y*.65;
        float front=halfHull-p.x;
        float aft=-p.x-halfHull+4.;
        float behind=scope.x-p.x;
        float behindTower=${boat.scopes[1].x}-p.x;
        float run=max(0.,aft);
        float bowWidth=max(0.,front)*.36;
        float bow=band(z-bowWidth+broken*(.35+bowWidth*.11),1.05+bowWidth*.13)
          *smoothstep(-1.,1.,front)*exp(-.042*max(front,0.))*past(front).r;
        float stern=past(aft).g*smoothstep(-3.,3.,aft)*exp(-run*.018)*(1.-smoothstep(118.,167.,run));
        float prop=stern*band(z+broken*(1.+run*.046),3.4+run*.148);
        float ridge=stern*band(z-(1.4+run*.32)+broken*1.4,1.8+run*.065);
        float side=hull.g*band(edge+.12+broken*.61,1.06+1.4*hull.b);
        float tower=past(behindTower).b*band(z+broken,2.3+max(behindTower,0.)*.089)*smoothstep(-2.,2.,behindTower)*exp(-max(behindTower,0.)*.071);
        float wake=past(behind).a*smoothstep(-.32,.18,behind)*exp(-max(behind,0.)*.161);
        float feather=wake*band(z-.29*behind+broken*.12,.225+.055*max(behind,0.));
        float collar=scope.y*band(length(vec2(behind,p.y)),.37);
        wash=bow+prop+.57*ridge+.60*tower+side*(.56+.85*hull.b)+feather*2.3+collar;
        shadow=hull.g*(1.-smoothstep(-.15,2.35,edge+grad.x));
        float detail=texture2D(field,sea*.44+noise.rg*.081+time*.017).b;
        float bubbles=.32*noise.b+.42*fleck+.26*detail+.22*grad.x;
        foam=clamp(wash*(.24+1.03*smoothstep(.32,.78,bubbles))+.09*side,0.,.97);
        grad+=(noise.rg-.5)*wash*.76;
        grad.y+=sign(p.y)*(.34*bow+.21*ridge+.18*side+.32*feather);
      }
      vec3 normal=normalize(vec3(-grad.x,1.,-grad.y));
      vec3 reflected=reflect(-v,normal);
      float fresnel=pow(1.-clamp(dot(normal,v),0.,1.),4.);
      float light=max(dot(normal,sun),0.);
      vec3 base=mix(vec3(.018,.103,.16),vec3(.07,.373,.427),light*light+.09*world.y);
      vec3 color=mix(base,air(reflected),.035+.54*fresnel);
      float shine=max(0.,dot(reflected,sun));
      color+=vec3(1.,.94,.85)*(2.2*pow(shine,370.)+.56*pow(shine,19.));
      color*=1.-.51*shadow;
      color=mix(color,vec3(.34,.72,.73),.28*min(1.,wash));
      color=mix(color,vec3(.88,.96,.96)+light*.08,foam);
      color=mix(color,air(-v)*.93,1.-exp(-.00285*d));
      vec3 below=deep(-v)+(vec3(.33,.38,.34)*pow(max(0.,-dot(normal,v)),4.)+.2*foam)*exp(-.021*d);
      // Soften the passage of the eye through the wave crests.
      float veil=smoothstep(0.,2.5,abs(cameraPosition.y));
      float opacity=mix(.08,1.,max(veil,smoothstep(2.,85.,d)));
      gl_FragColor=vec4(mix(color,below,wet),opacity);
    }`,
    }),
  )
  water.renderOrder = -1
  return water
}
