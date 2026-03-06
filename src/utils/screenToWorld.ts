import * as THREE from 'three'

const raycaster = new THREE.Raycaster()
const ndc = new THREE.Vector2()

export function screenToWorld(
  clientX: number,
  clientY: number,
  camera: THREE.Camera,
  canvasRect: DOMRect,
  planeZ: number = 0
): THREE.Vector3 | null {
  ndc.x = ((clientX - canvasRect.left) / canvasRect.width) * 2 - 1
  ndc.y = -((clientY - canvasRect.top) / canvasRect.height) * 2 + 1

  raycaster.setFromCamera(ndc, camera)

  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -planeZ)
  const intersection = new THREE.Vector3()
  const hit = raycaster.ray.intersectPlane(plane, intersection)

  return hit
}
