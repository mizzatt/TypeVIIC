"""Run from the repository root with npm ci, Python Pillow, Playwright and Chromium installed.
Generates matched JPEGs and frame cuts in review310/. Requires the Phase 3.9 commit.
"""
import base64
import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.request import urlopen

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

BASE = 'b75a7f5500b7014e70ae67db2245a4f65e0a940d'
out = Path('review310')
out.mkdir(exist_ok=True)
views = json.loads(Path('docs/phase-310/views.json').read_text())
guide = json.loads(Path('docs/phase-37/outline.json').read_text())
errors = []

STUDIO = r"""async () => {
  const ts = await (await fetch('/src/submarine/parts.ts')).text()
  const T = await import(ts.match(/from "([^"]*three.js[^"]*)"/)[1])
  const {createSubmarine} = await import('/src/submarine/model.ts')
  const {Parts} = await import('/src/submarine/parts.ts')
  const {hull} = await import('/src/submarine/hull.ts')
  const {saddles} = await import('/src/submarine/saddles.ts')
  const parts = new Parts()
  hull(parts)
  saddles(parts)
  const body = parts.finish()
  window.cut = x => {
    const lines = []
    for(const child of body.children) {
      const g=child.geometry, t=g.index.array, p=g.attributes.position
      for(let i=0;i<t.length;i+=3) {
        const a=[]
        for(let j=0;j<3;j++) {
          const l=t[i+j], r=t[i+(j+1)%3], u=p.getX(l), v=p.getX(r)
          if((u>x)===(v>x)) continue
          const k=(x-u)/(v-u)
          a.push([p.getZ(l)*(1-k)+p.getZ(r)*k, p.getY(l)*(1-k)+p.getY(r)*k])
        }
        if(a.length===2) lines.push(a)
      }
    }
    return lines
  }
  const w=new T.Scene(), m=createSubmarine(), r=new T.WebGLRenderer({antialias:true})
  w.background=new T.Color(0xc7d2d5)
  const sun=new T.DirectionalLight(0xfff6e8,2.15)
  sun.position.set(5,9,4)
  w.add(new T.HemisphereLight(0xe9f6ff,0xb8c6d1,1.97),sun,m)
  window.studio=([[e,t,f,s=0,a=0],i])=>{
    m.surfaces?.pose(s,a)
    const width=i<4?1920:1104, height=i<4?456:i<10?936:621
    r.setSize(width,height)
    const d=f*height/width
    const cam=i<10?new T.OrthographicCamera(-f/2,f/2,d/2,-d/2,.02,180):
      new T.PerspectiveCamera(f,width/height,.02,180)
    cam.position.set(...e)
    if(i===2||i===3||i===8||i===9) cam.up.set(0,0,i===2?-1:1)
    cam.lookAt(...t)
    r.render(w,cam)
    return r.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  }
}"""

SEA = """async () => {
  const {World}=await import('/src/app/World.ts')
  const {createRenderer}=await import('/src/rendering/Renderer.ts')
  const {DiveController}=await import('/src/simulation/DiveController.ts')
  const {OrbitCamera}=await import('/src/camera/OrbitCamera.ts')
  const view=document.querySelector('canvas')
  const w=new World(), r=createRenderer(view), orbit=new OrbitCamera(view), cam=orbit.view
  const gl=view.getContext('webgl2'), px=new Uint8Array(4)
  const sim=new DiveController()
  window.quality=(q,width)=>{
    w.environment.quality(q)
    r.resize(width,width*9/16,q)
    orbit.resize(width,width*9/16)
  }
  let previous=null, jump=0
  window.tick=seconds=>{
    for(let i=0;i<seconds*20;i++){
      sim.update(.05)
      orbit.update(sim,.05)
      const here=cam.position.clone()
      here.x-=sim.x
      if(previous) jump=Math.max(jump,here.distanceTo(previous))
      previous=here
      w.update(sim,.05,3-sim.depth)
      const gear=w.model.surfaces
      if(gear && Math.abs(gear.forward[0].rotation.z+sim.planeCue*8*Math.PI/180)>1e-6)
        throw Error('Incorrect world pose')
    }
  }
  function draw([eye,at,fov]) {
    cam.fov=fov
    cam.updateProjectionMatrix()
    cam.position.set(eye[0]+sim.x,eye[1]-sim.depth,eye[2])
    cam.lookAt(at[0]+sim.x,at[1]-sim.depth,at[2])
    w.update(sim,0,cam.position.y)
    r.draw(w.scene,cam)
  }
  window.sea=([name,v])=>{
    if(name==='transition'){sim.request('Periscope');tick(3.5)}
    if(name==='water-a') tick(6)
    if(name==='water-s'){sim.selectScope('search');tick(8)}
    if(name==='submerged'){sim.request('Submerged');tick(18)}
    if(name==='deep'){sim.request('Deep');tick(25)}
    if(name==='surfacing'){sim.request('Surface');tick(17)}
    if(name.startsWith('water-')) for(const c of v.slice(0,2)) c[1]+=sim.depth
    draw(v)
    return [view.toDataURL('image/jpeg',.95).split(',')[1],sim.state,sim.depth,jump,sim.planeCue]
  }
  window.perf=q=>{
    quality(q,480)
    let start=0
    for(let i=0;i<6;i++){
      draw([[55,14,48],[10,.5,0],32])
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)
      if(i===0)start=performance.now()
    }
    return (performance.now()-start)/5
  }
  quality('Medium',960)
  tick(4)
}"""


def page(browser, url, program):
    p = browser.new_page()
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:600]) if m.type == 'error' else None)
    p.route('**/sheet310', lambda route: route.fulfill(
        content_type='text/html', body='<link rel="icon" href="data:,"><canvas></canvas>'))
    p.goto(url + '/sheet310')
    p.evaluate('() => {let s=4952; Math.random=()=>((s=s*16807%2147483647)/2147483647)}')
    p.evaluate(program)
    return p


def capture(root, label, port):
    url = f'http://127.0.0.1:{port}'
    server = subprocess.Popen(['node_modules/.bin/vite', '--host', '127.0.0.1',
                               '--port', str(port), '--strictPort'], cwd=root)
    try:
        for _ in range(100):
            try:
                with urlopen(url, timeout=2):
                    break
            except OSError:
                if server.poll() is not None:
                    raise
                time.sleep(.2)
        with sync_playwright() as pw:
            browser = pw.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
            p = page(browser, url, SEA)
            timings = {q: p.evaluate('q=>perf(q)', q) for q in ('Low','Medium','High')}
            print('frame ms', label, timings, flush=True)
            p.close()
            p = page(browser, url, STUDIO)
            cuts = [p.evaluate('x=>cut(x)', f[1]) for f in guide['frames']]
            for i, (name, v) in enumerate(views.items()):
                if i == len(views)-7:
                    p.close()
                    p = page(browser, url, SEA)
                if i < len(views)-7:
                    data = p.evaluate('a=>studio(a)', [v,i])
                else:
                    data, *state = p.evaluate('a=>sea(a)', [name,v])
                    print(label, name, state, flush=True)
                (out / f'{label}-{name}.jpg').write_bytes(base64.b64decode(data))
            browser.close()
        if errors:
            raise RuntimeError(errors)
        return cuts, timings
    finally:
        server.terminate()
        server.wait()


with tempfile.TemporaryDirectory() as folder:
    root = Path(folder)
    archive = root / 'base.tar'
    subprocess.run(['git', 'archive', '-o', str(archive), BASE, 'src', 'index.html', 'package.json'], check=True)
    shutil.unpack_archive(archive, root)
    (root / 'node_modules').symlink_to(Path('node_modules').resolve(), target_is_directory=True)
    before, t0 = capture(root, 'before', 5193)
after, t1 = capture(Path.cwd(), 'after', 5190)
(out / 'measurements.json').write_text(json.dumps(dict(before=t0, after=t1), indent=2)+'\n')

# Actual triangle cuts, common metre grid and approximate drawing landmarks.
panels = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1530" font-family="sans-serif">',
          '<rect width="100%" height="100%" fill="#edf2ef"/>',
          '<text x="34" y="58" font-size="36">Transverse cuts   /   1 m grid     •     Navy = drawing estimates</text>',
          '<text x="1570" y="58" font-size="36" fill="#b15419">3.9</text>',
          '<text x="1780" y="58" font-size="36" fill="#05766d">3.10</text>']
for i, (frame,x,d,y,w,r,c,k,h) in enumerate(guide['frames']):
    cx, cy = 400+(i%3)*800, 305+(i//3)*714
    panels.append(f'<text x="{cx-348}" y="{cy-170}" font-size="32">Frame {frame}   /   X {x:+.1f} m</text>')
    panels.append(f'<g transform="translate({cx},{cy}) scale(100,-100)">')
    for j in range(-3,4):
        panels.append(f'<path d="M{j} -5V1.5" stroke="#cdd8d5" stroke-width=".012"/>')
    for j in range(-5,2):
        panels.append(f'<path d="M-3.6 {j}H3.6" stroke="#cdd8d5" stroke-width=".012"/>')
    for cuts, color, width in [(before,'#b15419',.055),(after,'#05766d',.032)]:
        path = ' '.join(f'M{a:.4f} {b:.4f}L{u:.4f} {v:.4f}' for (a,b),(u,v) in cuts[i] if min(b,v)<y-.165)
        panels.append(f'<path d="{path}" stroke="{color}" fill="none" stroke-width="{width}"/>')
    for sign in [-1,1]:
        marks = [(sign*d,y),(0,k),(sign*w,h-1.2 if h is not None else c),(0,c-r)]
        if h is not None:
            marks.append((sign*(w-1.2),h))
        for z,v in marks:
            panels.append(f'<circle cx="{z}" cy="{v}" r=".078" fill="#102535"/>')
    panels.append('</g>')
(out / 'sections.svg').write_text('\n'.join(panels+['</svg>'])+'\n')

# Match the Phase 3.7 guide to the actual camera origin and pixel scale.
for key in ['port','starboard','overhead','underside']:
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 456">']
    for index, sign, color in ([(3,1,'#f49b49'),(3,-1,'#f49b49'),(4,1,'#2dd9cc'),(4,-1,'#2dd9cc')]
                              if key in ['overhead','underside'] else [(1,1,'#2dd9cc'),(2,1,'#f49b49')]):
        pts = []
        for row in guide['readings']:
            x = 960 + row[0]*1920/70*(-1 if key=='port' else 1)
            y = 228 + ((1-row[index]) if index<3 else sign*row[index])*1920/70
            pts.append(f'{x:.2f},{y:.2f}')
        svg.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="{color}" stroke-width="2.4"/>')
    (out / (key+'.svg')).write_text('\n'.join(svg+['</svg>'])+'\n')

# Retain the link to the audit when the local viewer is outside docs/.
source = Path('docs/phase-310')
shutil.copyfile(source / 'views.json', out / 'views.json')
viewer = (source / 'review.html').read_text()
(out / 'review.html').write_text(viewer.replace('../underwater.md', '../docs/underwater.md'))

for side in ['before', 'after']:
    for group in range(3):
        panel = Image.new('RGB', (1320, 1375), '#15252e')
        for i, key in enumerate(list(views)[group * 15:group * 15 + 15]):
            with Image.open(out / f'{side}-{key}.jpg') as img:
                img.thumbnail((438, 245))
                x, y = i % 3 * 440, i // 3 * 275
                panel.paste(img, (x, y))
                ImageDraw.Draw(panel).text((x + 5, y + 249), key)
        panel.save(out / f'{side}-sheet{group}.jpg', quality=87)
