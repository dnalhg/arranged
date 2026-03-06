import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import { canvasBridge } from '../../store/canvasBridge'

export function CanvasBridgeConnector() {
  const { camera, gl } = useThree()

  useEffect(() => {
    canvasBridge.set(camera, gl.domElement)
    return () => canvasBridge.clear()
  }, [camera, gl])

  return null
}
