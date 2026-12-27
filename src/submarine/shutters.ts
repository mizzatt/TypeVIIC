import { boat } from '../config/dimensions.ts'

// Exterior envelopes only. Two levels on each cheek (XY), one panel
// across the centreline under the counter (XZ). See docs/underwater.md.
export const shutters = {
  upper: { x: 30.045, v: -0.924, halfLength: 1.26, halfWidth: 0.294, corner: 0.037 },
  lower: { x: 29.84, v: -1.84, halfLength: 1.055, halfWidth: 0.298, corner: 0.047 },
  stern: { x: -30.799, v: 0, halfLength: 0.418, halfWidth: 0.328, corner: 0.199 },
}
const panel = (q: typeof shutters.upper) =>
  `abs(sheet-vec2(${q.x},${q.v.toFixed(3)}))-vec2(${q.halfLength},${q.halfWidth})+${q.corner}`

// Relief lives on the actual hull triangles, including the turn of the stem.
export const shutterRelief = `
  vec2 sheet=local.x < 0. ? local.xz : local.xy;
  float gap=5.;
  float slot=5.;
  float face=5.;
  if(local.x>28.5){
    vec2 a=${panel(shutters.upper)};
    vec2 b=${panel(shutters.lower)};
    float top=length(max(a,vec2(0.)))+min(max(a.x,a.y),0.)-${shutters.upper.corner};
    float bottom=length(max(b,vec2(0.)))+min(max(b.x,b.y),0.)-${shutters.lower.corner};
    // Clip the lower forward corner to the rising forefoot.
    bottom=max(bottom,dot(sheet-vec2(30.85,-1.79),vec2(.661,-.75)));
    gap=min(top,bottom);
  }else if(local.x < -30. && local.y < -.68){
    vec2 a=${panel(shutters.stern)};
    gap=length(max(a,vec2(0.)))+min(max(a.x,a.y),0.)-${shutters.stern.corner};
    // Flanking groups in photo B10. Darkness only, no hole through the shell.
    vec2 port=vec2(local.x+30.86,abs(local.z)-.447);
    port.x-=clamp(floor(port.x/.193+.5),-1.,1.)*.193;
    slot=length(max(abs(port)-vec2(.042,.009),vec2(0.)))-.023;
  }else if(local.x>22. && local.x<28.){
    // Flush listening faces. Placement on the arc remains comparative.
    vec2 radial=sheet-vec2(${boat.forePlane.x},${boat.forePlane.y + 0.44});
    float pitch=PI/23.;
    float angle=clamp(floor(atan(radial.y,radial.x)/pitch+.5),0.,23.)*pitch;
    face=length(radial-1.67*vec2(cos(angle),sin(angle)))-.048;
  }
  float footprint=max(.0001,length(fwidth(sheet)));
  float clarity=1.-smoothstep(.015,.082,footprint);
  float joint=lineAt(abs(gap),.006,footprint)*clarity;
  float rim=lineAt(abs(gap+.012),.004,footprint)*clarity;
  float vent=(1.-smoothstep(-.004,.004+footprint*.4,slot))*clarity;
  float spot=(1.-smoothstep(-.002,.002+footprint*.4,face))*clarity;
  float inside=(1.-smoothstep(-.004,.004,gap))*clarity;
  diffuseColor.rgb*=1.-.78*joint+.18*rim+.064*inside-.87*vent;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.091,.079,.051),spot*.74);
  roughnessFactor+=.085*joint-.047*inside-.103*spot;
  relief+=-.0027*joint+.00065*rim-.004*vent+.0008*spot;
`
