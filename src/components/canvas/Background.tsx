import { useMemo } from 'react'
import * as THREE from 'three'

export function Background() {
  const texture = useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size * 0.7
    )
    gradient.addColorStop(0, '#faf5ef')
    gradient.addColorStop(1, '#e8e0d4')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    return tex
  }, [])

  return (
    <mesh position={[0, 0, -2]}>
      <planeGeometry args={[200, 200]} />
      <meshBasicMaterial map={texture} />
    </mesh>
  )
}
