import { shutterRelief } from './shutters.ts'
import * as T from 'three'
import { boat } from '../config/dimensions.ts'
export const paint = {
  tread: 0x424c50,
  steel: 0x728086,
  bridge: 0x98a4a7,
  rail: 0x4c585d,
  trim: 0x39444a,
  hole: 0x0f171b,
  deck: 0x706051,
  plank: 0x665f53,
  black: 0x24292c,
  screw: 0xada28a,
  bronze: 0x997e52,
  porcelain: 0x634233,
  machined: 0x889599,
  glass: 0x163439,
  silver: 0xbcc5c4,
  casing: 0x7b878a,
  hull: 0x7a878a,
  appendage: 0x39454b,
}

// Evaluate in the geometry's own frame so the grain stays attached even
// during a dive, propeller rotation or a floating-origin shift.
const fields = `
varying vec3 local;
float randomValue(vec2 p) {
  vec3 v=fract(vec3(p.xyx)*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float field(vec2 p){
  vec2 q=floor(p),t=fract(p);
  t=t*t*(3.-2.*t);
  return mix(mix(randomValue(q),randomValue(q+vec2(1,0)),t.x),
             mix(randomValue(q+vec2(0,1)),randomValue(q+1.),t.x),t.y);
}
// Fade details smaller than a pixel.
float lineAt(float d, float halfWidth, float pixel){
  return 1.-smoothstep(max(0.,halfWidth-pixel*.5),halfWidth+pixel*.5,d);
}
`

// Screen derivatives of metre-scale relief, with a bounded grazing response.
const reliefNormal = `
  vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
  vec3 tx=cross(dy,normal),ty=cross(normal,dx);
  float det=dot(dx,tx);
  vec3 slope=(tx*dFdx(relief)+ty*dFdy(relief))*sign(det)/max(abs(det),1.e-9);
  normal=normalize(normal-clamp(slope,vec3(-.18),vec3(.18)));
`

const decking = `
  float across=local.z/(local.y<2.?.1:.127);
  float plank=floor(across+.5);
  float board=randomValue(vec2(plank,3.));
  float along=(local.x+board*3.4)/3.6;
  float grainU=across*19.+field(vec2(local.x*1.6,plank))*.83;
  float grain=field(vec2(local.x*4.,grainU));
  float coarse=field(vec2(local.x*.93,grainU*.23));
  float closeUp=1.-smoothstep(.2,.9,fwidth(across));
  float seam=lineAt(abs(fract(across)-.5),.037,fwidth(across));
  float end=lineAt(abs(fract(along)-.5),.0016,fwidth(local.x)/3.6);
  float joint=max(seam,end);
  if(local.y<2.){
    // Dark preservative with longitudinal streaks, worn along each
    // board. Keep the short wooden spacers distinct from plank faces.
    float edge=abs(fract(across+.5)-.5);
    float spacer=smoothstep(.36,.4,edge);
    float wear=field(vec2(local.x*.76,plank*3.+.31));
    float fibre=field(vec2(local.x*6.,grainU*3.7+coarse*1.6));
    float detail=1.-smoothstep(.0009,.003,fwidth(local.z));
    grain=mix(grain,.26*grain+.74*fibre,detail);
    joint=max(end*.56, .37*lineAt(abs(edge-.375),.024,fwidth(across)));
    diffuseColor.rgb*=mix(vec3(.245,.31,.39),vec3(.57,.64,.68),wear)
       *mix(1.,.71,spacer*closeUp);

  }
  float tint=randomValue(vec2(plank,floor(along+.5)));
  diffuseColor.rgb *= mix(vec3(.76,.79,.83), vec3(1.1,1.04,.99),tint);
  diffuseColor.rgb *= mix(.86,(.72+.36*coarse+.26*grain)*(1.-joint*.8),closeUp);
  relief=closeUp*(grain*.00065-joint*.003);
  roughnessFactor+=closeUp*(.15*(grain-.5)+.1*joint);
  // Local contact shade at pedestal feet, scope bases and fairwater.
  float deckDist=length(local.xz-vec2(${boat.deckGunX},0.))-.61;
  float towerDist=length(vec2(max(abs(local.x-1.45)-2.02,0.),local.z))-mix(.65,1.26,smoothstep(-1.,1.,local.x));
  float upperDist=min(length(local.xz-vec2(${boat.bridge.basketX.toFixed(2)},0.))-.31,
     min(length(local.xz-vec2(${boat.scopes[0].x},0.)),length(local.xz-vec2(${boat.scopes[1].x},0.)))-.34);
  float contact=local.y<2.?min(deckDist,towerDist):upperDist;
  diffuseColor.rgb*=.48+.52*smoothstep(-.02,.24,contact);
`

const steelFinish = `
  vec2 uv=local.xy+local.z*vec2(.37,.76);
  float fade=1.-smoothstep(.008,.05,length(fwidth(uv)));
  float fine=field(uv*96.);
  float runoff=field(uv*vec2(17.,1.6));
  float mottling=field(uv*3.7);
  float wear=smoothstep(.68,.94,runoff*.47+mottling*.53);
  float patina=.84+.22*mottling+.12*runoff+.19*fade*(fine-.5);
  diffuseColor.rgb*=patina*mix(vec3(1.),vec3(.91,.66,.51),wear);
  roughnessFactor+=.15*(mottling-.5)+.1*wear+.13*(fine-.5)*fade;
  relief=fade*fine*.00055;
`
const plating =
  steelFinish +
  `
  float plate=abs(fract(local.x/1.84+.5)-.5)*1.84;
  float pixel=fwidth(local.x);
  float weld=lineAt(plate,.008,pixel)-.58*lineAt(plate,.019,pixel);
  relief=fade*(fine*.00055+weld*.0022);
  diffuseColor.rgb*=1.+.42*weld*(1.-smoothstep(.012,.07,pixel));
`
// Low circular anti-slip bosses on the steel end plates.
const tread = `
  vec2 tile=local.xz/.058;
  tile.x+=.5*mod(floor(tile.y),2.);
  float radius=length(fract(tile)-.5);
  float boss=lineAt(radius,.157,length(fwidth(local.xz))/.058);
  boss*=1.-smoothstep(.005,.03,length(fwidth(local.xz)));
  relief+=.0024*boss;
  roughnessFactor+=.17-.09*boss;
  diffuseColor.rgb*=(.91+.23*boss)*(.79+.35*field(local.xz*4.));
`
// ONI II.B.2 distinguishes the riveted superstructure side sheets.
// Follow the frame rhythm. Relief fades before the heads become subpixel.
const rivets = `
  vec2 offset=(fract(vec2((local.x+.21)/.6, local.y/.082)+.5)-.5)*vec2(.6,.082);
  float head=lineAt(length(offset),.008,length(fwidth(local.xy)))*fade;
  relief+=head*.002;
  diffuseColor.rgb*=1.-.18*head;
`
const boot = `
  diffuseColor.rgb *= mix(vec3(.19,.23,.26),vec3(1.),smoothstep(.36,.39,local.y));
  float wetBand=exp(-abs(local.y-.23)*5.);
  diffuseColor.rgb*=1.-wetBand*(.36+.22*runoff);
  roughnessFactor-=.21*wetBand;
`

// Broad sky and sea reflection lobes follow the existing hemisphere light.
// Indirect diffuse carries the water column's tint and light falloff.
const reflections = `
  vec3 ray=transformDirectionByInverseViewMatrix(reflect(-geometryViewDir,normal),viewMatrix);
  float sky=smoothstep(-.58,.48,ray.y);
  float fresnel=pow(1.-clamp(dot(geometryViewDir,normal),0.,1.),4.);
  outgoingLight+=reflectedLight.indirectDiffuse*mix(vec3(.20,.42,.58),vec3(.78,.94,1.),sky)
    *(.17+metalnessFactor+.72*fresnel)*(1.-.78*roughnessFactor);
`

// A stronger sky/sea boundary in the dark, polished optical panes.
// Use scene irradiance so the glint dims and shifts colour with depth.
const windowReflection = `
  float reflectedSky=smoothstep(-.07,.09,ray.y);
  outgoingLight+=reflectedLight.indirectDiffuse*(vec3(.04,.16,.21)+vec3(2.9,2.6,2.4)*reflectedSky)
      *(.7+fresnel);
`

export function exteriorMaterial(color: number) {
  const timber = color === paint.deck || color === paint.plank
  const bare = [paint.screw, paint.bronze, paint.machined, paint.silver].includes(color)
  const ceramic = color === paint.porcelain
  const dark = [paint.black, paint.hole].includes(color)
  const material = new T.MeshStandardMaterial({
    color,
    side: T.DoubleSide,
    metalness: bare ? 0.48 : timber || ceramic || dark ? 0 : 0.13,
    roughness: bare ? 0.37 : ceramic ? 0.29 : timber ? 0.77 : dark ? 0.86 : 0.59,
  })
  if (color === paint.glass) {
    material.roughness = 0.095
    material.metalness = 0.38
  }
  const surface =
    color === paint.deck
      ? decking
      : color === paint.tread
        ? plating + tread
        : color === paint.casing
          ? plating + boot + rivets
          : color === paint.hull
            ? steelFinish + boot + shutterRelief
            : color === paint.appendage
              ? steelFinish
              : [paint.bridge, paint.steel].includes(color)
                ? plating
                : ''
  const finish = reflections + (color === paint.glass ? windowReflection : '')
  material.customProgramCacheKey = () => surface + finish
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 local;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nlocal=position;',
      )
    shader.fragmentShader =
      fields +
      shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nfloat relief=0.;\n' + surface,
        )
        .replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n' + (surface ? reliefNormal : ''),
        )
        .replace('#include <opaque_fragment>', finish + '\n#include <opaque_fragment>')
  }
  return material
}
