import './ui/style.css'
import { start } from './app/Application'
import { showError } from './ui/Interface'

try {
  const stop = start(document.querySelector('canvas')!)
  import.meta.hot?.dispose(stop)
} catch (error) {
  console.error(error)
  showError('Could not start the viewer. Check that WebGL 2 and hardware acceleration are enabled.')
}
