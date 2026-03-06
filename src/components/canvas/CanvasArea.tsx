import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { SceneLighting } from './SceneLighting'
import { SceneControls } from './SceneControls'
import { Background } from './Background'
import { DropPlane } from './DropPlane'
import { DragPreview } from './DragPreview'
import { BouquetGroup } from './BouquetGroup'
import { CanvasBridgeConnector } from './CanvasBridgeConnector'
import { Toolbar } from '../toolbar/Toolbar'
import { LayerControls } from '../toolbar/LayerControls'
import { PropertiesPanel } from '../toolbar/PropertiesPanel'

export function CanvasArea() {
  return (
    <div className="flex-1 relative h-full" onContextMenu={(e) => e.preventDefault()}>
      <Canvas
        camera={{
          fov: 50,
          position: [0, 0, 8] as [number, number, number],
          near: 0.1,
          far: 1000,
        }}
        gl={{ preserveDrawingBuffer: true }}
      >
        <color attach="background" args={['#faf5ef']} />
        <CanvasBridgeConnector />
        <Suspense fallback={null}>
          <SceneLighting />
          <SceneControls />
          <Background />
          <DropPlane />
          <BouquetGroup />
          <DragPreview />
        </Suspense>
      </Canvas>

      <Toolbar />
      <LayerControls />
      <PropertiesPanel />
    </div>
  )
}
