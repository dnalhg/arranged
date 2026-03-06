import { useBouquetStore } from '../../store/bouquetStore'
import { useCallback } from 'react'
import * as THREE from 'three'

export function DropPlane() {
  const handleClick = useCallback(
    (e: THREE.Event & { stopPropagation: () => void }) => {
      e.stopPropagation()
      useBouquetStore.getState().selectFlower(null)
    },
    []
  )

  return (
    <mesh
      position={[0, 0, -1]}
      onClick={handleClick}
    >
      <planeGeometry args={[100, 100]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  )
}
