import { useState } from 'react'
import { useDragStore } from '../../store/dragStore'
import type { FlowerAsset } from '../../types/flower'

function nameToColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const h = Math.abs(hash) % 360
  return `hsl(${h}, 40%, 30%)`
}

interface FlowerCardProps {
  flower: FlowerAsset
}

export function FlowerCard({ flower }: FlowerCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const startDrag = useDragStore((s) => s.startDrag)

  return (
    <div
      onPointerDown={(e) => {
        e.preventDefault()
        startDrag(flower.id)
      }}
      className="group flex flex-col items-center gap-1.5 p-2 rounded-lg cursor-grab active:cursor-grabbing bg-neutral-800/50 border border-neutral-700/50 hover:border-violet-500/50 hover:bg-neutral-800 transition-all duration-150 hover:scale-[1.03] select-none"
    >
      <div
        className="relative w-full aspect-square rounded-md overflow-hidden"
        style={!imgLoaded || imgError ? { backgroundColor: nameToColor(flower.name) } : undefined}
      >
        {!imgError && (
          <img
            src={flower.thumbnailUrl}
            alt={flower.name}
            draggable={false}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`w-full h-full object-contain transition-opacity duration-200 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
        {(!imgLoaded || imgError) && (
          <div className="absolute inset-0 flex items-center justify-center text-neutral-400 text-xs font-medium">
            {flower.name.split(' ')[0]}
          </div>
        )}
      </div>
      <span className="text-xs text-neutral-300 text-center leading-tight truncate w-full">
        {flower.name}
      </span>
    </div>
  )
}
