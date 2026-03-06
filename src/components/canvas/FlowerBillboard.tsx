import { Suspense, useRef, useCallback, useMemo } from 'react'
import { useGLTF, Clone, Edges } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { FlowerInstance } from '../../types/flower'
import { getFlowerAsset } from '../../data/flowerCatalog'
import { useBouquetStore } from '../../store/bouquetStore'
import { canvasBridge } from '../../store/canvasBridge'
import { screenToWorld } from '../../utils/screenToWorld'

interface FlowerBillboardProps {
  flower: FlowerInstance
}

function FlowerMesh({ flower }: FlowerBillboardProps) {
  const asset = getFlowerAsset(flower.assetId)
  const { scene } = useGLTF(asset?.modelUrl ?? '')
  const groupRef = useRef<THREE.Group>(null)
  const isDraggingRef = useRef(false)
  const { camera, gl } = useThree()

  const selectedFlowerId = useBouquetStore((s) => s.selectedFlowerId)
  const isSelected = selectedFlowerId === flower.instanceId

  const scale = asset
    ? flower.scale * Math.max(asset.naturalScale[0], asset.naturalScale[1])
    : flower.scale

  const handlePointerDown = useCallback(
    (e: THREE.Event & { stopPropagation: () => void; nativeEvent: PointerEvent }) => {
      const button = (e as any).button ?? e.nativeEvent.button

      // Right-click: set orbit pivot to this flower's position, let event propagate to OrbitControls
      if (button === 2) {
        const controls = canvasBridge.controls
        if (controls) {
          // Shift camera by the same delta so the view doesn't jump
          const dx = flower.position[0] - controls.target.x
          const dy = flower.position[1] - controls.target.y
          const dz = flower.position[2] - controls.target.z
          controls.target.set(...flower.position)
          camera.position.x += dx
          camera.position.y += dy
          camera.position.z += dz
          controls.update()
        }
        return
      }

      // Left-click: select + drag
      e.stopPropagation()
      useBouquetStore.getState().selectFlower(flower.instanceId)
      isDraggingRef.current = true
      const canvas = gl.domElement
      canvas.setPointerCapture(e.nativeEvent.pointerId)

      const planeZ = flower.position[2]
      const canvasRect = canvas.getBoundingClientRect()

      const onPointerMove = (moveEvent: PointerEvent) => {
        if (!isDraggingRef.current) return
        const worldPos = screenToWorld(
          moveEvent.clientX,
          moveEvent.clientY,
          camera,
          canvasRect,
          planeZ
        )
        if (worldPos) {
          useBouquetStore
            .getState()
            .updateFlower(flower.instanceId, {
              position: [worldPos.x, worldPos.y, planeZ],
            })
        }
      }

      const onPointerUp = () => {
        isDraggingRef.current = false
        canvas.removeEventListener('pointermove', onPointerMove)
        canvas.removeEventListener('pointerup', onPointerUp)
        useBouquetStore.getState().pushHistory()
      }

      canvas.addEventListener('pointermove', onPointerMove)
      canvas.addEventListener('pointerup', onPointerUp)
    },
    [flower.instanceId, flower.position, camera, gl]
  )

  // Compute bounding box for selection wireframe
  const bbox = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    return { size, center }
  }, [scene])

  return (
    <group
      position={flower.position}
      rotation={flower.rotation}
      renderOrder={flower.layerIndex * 10}
    >
      <group
        ref={groupRef}
        scale={[scale, scale, scale]}
        onPointerDown={handlePointerDown}
        onClick={(e: any) => e.stopPropagation()}
      >
        <Clone object={scene} />

        {isSelected && (
          <mesh position={[bbox.center.x, bbox.center.y, bbox.center.z]}>
            <boxGeometry args={[bbox.size.x * 1.05, bbox.size.y * 1.05, bbox.size.z * 1.05]} />
            <meshBasicMaterial visible={false} />
            <Edges color="#4a90d9" lineWidth={1.5} />
          </mesh>
        )}
      </group>
    </group>
  )
}

export function FlowerBillboard({ flower }: FlowerBillboardProps) {
  return (
    <Suspense fallback={null}>
      <FlowerMesh flower={flower} />
    </Suspense>
  )
}
