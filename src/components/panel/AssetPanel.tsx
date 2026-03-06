import { useUIStore } from '../../store/uiStore'
import { PanelHeader } from './PanelHeader'
import { CategoryGrid } from './CategoryGrid'

export function AssetPanel() {
  const isPanelOpen = useUIStore((s) => s.isPanelOpen)

  return (
    <div
      className={`
        flex flex-col h-full bg-neutral-900/95 border-r border-neutral-800 z-10
        transition-all duration-200 ease-in-out overflow-hidden
        ${isPanelOpen ? 'w-70' : 'w-0 border-r-0'}
      `}
    >
      <div className="flex flex-col h-full min-w-70">
        <PanelHeader />
        <CategoryGrid />
      </div>
    </div>
  )
}
