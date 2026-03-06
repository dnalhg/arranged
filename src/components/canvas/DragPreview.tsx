import { Suspense, useMemo } from 'react'
import { useGLTF, Clone } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useDragStore } from '../../store/dragStore'
import { useBouquetStore } from '../../store/bouquetStore'
import { getFlowerAsset } from '../../data/flowerCatalog'
import { screenToWorld } from '../../utils/screenToWorld'
import { useRef } from 'react'

function DragPreviewInner() {
  const groupRef = useRef<THREE.Group>(null)
  const { camera, gl } = useThree()

  useFrame(() => {
    const { isDragging, isOverCanvas, cursorPosition, draggedAssetId } =
      useDragStore.getState()
    const group = groupRef.current
    if (!group) return

    if (!isDragging || !isOverCanvas || !cursorPosition || !draggedAssetId) {
      group.visible = false
      return
    }

    const activeLayer = useBouquetStore.getState().activeLayer
    const planeZ = activeLayer * 0.1
    const canvasRect = gl.domElement.getBoundingClientRect()
    const worldPos = screenToWorld(
      cursorPosition.clientX,
      cursorPosition.clientY,
      camera,
      canvasRect,
      planeZ
    )

    if (worldPos) {
      group.position.set(worldPos.x, worldPos.y, planeZ + 0.01)
      group.visible = true
    } else {
      group.visible = false
    }
  })

  const draggedAssetId = useDragStore((s) => s.draggedAssetId)
  if (!draggedAssetId) return null

  return (
    <group ref={groupRef} visible={false}>
      <Suspense fallback={null}>
        <DragPreviewModel assetId={draggedAssetId} />
      </Suspense>
    </group>
  )
}

function DragPreviewModel({ assetId }: { assetId: string }) {
  const asset = getFlowerAsset(assetId)
  const { scene } = useGLTF(asset?.modelUrl ?? '')

  const transparentScene = useMemo(() => {
    const cloned = scene.clone(true)
    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        const mat = (child.material as THREE.Material).clone()
        if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshBasicMaterial) {
          mat.transparent = true
          mat.opacity = 0.5
          mat.depthWrite = false
        }
        child.material = mat
      }
    })
    return cloned
  }, [scene])

  if (!asset) return null

  const scale = Math.max(asset.naturalScale[0], asset.naturalScale[1])

  return (
    <group scale={[scale, scale, scale]}>
      <primitive object={transparentScene} />
    </group>
  )
}

export function DragPreview() {
  const isDragging = useDragStore((s) => s.isDragging)
  if (!isDragging) return null

  return (
    <Suspense fallback={null}>
      <DragPreviewInner />
    </Suspense>
  )
}
