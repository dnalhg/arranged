import { OrbitControls } from '@react-three/drei'
import { useDragStore } from '../../store/dragStore'
import { canvasBridge } from '../../store/canvasBridge'
import { useRef, useEffect } from 'react'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

export function SceneControls() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const isDragging = useDragStore((s) => s.isDragging)

  useEffect(() => {
    if (controlsRef.current) {
      canvasBridge.setControls(controlsRef.current)
    }
    return () => canvasBridge.setControls(null)
  }, [])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.1}
      minPolarAngle={0.5}
      maxPolarAngle={2.6}
      enabled={!isDragging}
      mouseButtons={{
        LEFT: undefined as unknown as number,
        MIDDLE: 2,
        RIGHT: 0,
      }}
    />
  )
}
