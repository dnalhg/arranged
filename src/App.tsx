import { Sidebar } from './components/sidebar/Sidebar'
import { AssetPanel } from './components/panel/AssetPanel'
import { CanvasArea } from './components/canvas/CanvasArea'
import { DragGhost } from './components/drag/DragGhost'
import { DragManager } from './components/drag/DragManager'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { preloadAllModels } from './data/flowerCatalog'

preloadAllModels()

export default function App() {
  useKeyboardShortcuts()

  return (
    <DragManager>
      <div className="flex h-screen w-screen overflow-hidden">
        <Sidebar />
        <AssetPanel />
        <CanvasArea />
        <DragGhost />
      </div>
    </DragManager>
  )
}
