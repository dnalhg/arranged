import { useDragStore } from '../../store/dragStore'
import { getFlowerAsset } from '../../data/flowerCatalog'

function nameToColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 40%, 30%)`
}

export function DragGhost() {
  const isDragging = useDragStore((s) => s.isDragging)
  const draggedAssetId = useDragStore((s) => s.draggedAssetId)
  const cursorPosition = useDragStore((s) => s.cursorPosition)

  if (!isDragging || !draggedAssetId || !cursorPosition) return null

  const asset = getFlowerAsset(draggedAssetId)
  if (!asset) return null

  return (
    <div
      className="fixed z-50 pointer-events-none"
      style={{
        left: cursorPosition.clientX - 32,
        top: cursorPosition.clientY - 32,
      }}
    >
      <div
        className="w-16 h-16 rounded-lg overflow-hidden opacity-70 shadow-lg"
        style={{ backgroundColor: nameToColor(asset.name) }}
      >
        <img
          src={asset.thumbnailUrl}
          alt={asset.name}
          draggable={false}
          className="w-full h-full object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none'
          }}
        />
      </div>
    </div>
  )
}
