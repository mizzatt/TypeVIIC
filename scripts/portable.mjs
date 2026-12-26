// Inline the static Vite output so a visitor can open one file offline.
import { readFile, writeFile } from 'node:fs/promises'

let html = await readFile('dist/index.html', 'utf8')
const script = html.match(/<script [^>]*src="\.\/(assets\/[^"]+\.js)"[^>]*><\/script>/)
const style = html.match(/<link [^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/)
if (!script || !style) throw new Error('Expected one bundled script and stylesheet')

const js = await readFile('dist/' + script[1], 'utf8')
const css = await readFile('dist/' + style[1], 'utf8')
const project = await readFile('LICENSE', 'utf8')
const three = await readFile('node_modules/three/LICENSE', 'utf8')
if (/<\/script/i.test(js) || /<\/style/i.test(css)) throw new Error('Unsafe inline content')
html = html
  .replace(script[0], () => '<script type="module">' + js + '</script>')
  .replace(style[0], () => '<style>' + css + '</style>')
if (html.includes('./assets/')) throw new Error('Additional assets require a static server')
await writeFile('dist/TypeVIIC.html', html + '\n<!--\n' + project + '\n' + three + '\n-->\n')
