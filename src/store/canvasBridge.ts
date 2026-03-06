import type * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

let camera: THREE.Camera | null = null
let glDomElement: HTMLCanvasElement | null = null
let orbitControls: OrbitControlsImpl | null = null

export const canvasBridge = {
  get camera() {
    return camera
  },
  get domElement() {
    return glDomElement
  },
  get controls() {
    return orbitControls
  },
  set(cam: THREE.Camera, el: HTMLCanvasElement) {
    camera = cam
    glDomElement = el
  },
  setControls(controls: OrbitControlsImpl | null) {
    orbitControls = controls
  },
  clear() {
    camera = null
    glDomElement = null
    orbitControls = null
  },
}
