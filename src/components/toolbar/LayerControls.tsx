import { ChevronUp, ChevronDown, ChevronsUp, ChevronsDown } from 'lucide-react'
import { useBouquetStore } from '../../store/bouquetStore'

const btnClass =
  'p-1.5 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none'

export function LayerControls() {
  const selectedFlowerId = useBouquetStore((s) => s.selectedFlowerId)
  const flower = useBouquetStore((s) =>
    s.selectedFlowerId ? s.flowers.find((f) => f.instanceId === s.selectedFlowerId) : null
  )
  const activeLayer = useBouquetStore((s) => s.activeLayer)
  const totalLayers = useBouquetStore((s) => s.totalLayers)
  const moveLayerForward = useBouquetStore((s) => s.moveLayerForward)
  const moveLayerBackward = useBouquetStore((s) => s.moveLayerBackward)
  const bringToFront = useBouquetStore((s) => s.bringToFront)
  const sendToBack = useBouquetStore((s) => s.sendToBack)
  const setActiveLayer = useBouquetStore((s) => s.setActiveLayer)

  // When no flower selected, show active layer selector
  if (!selectedFlowerId || !flower) {
    return (
      <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 bg-black/70 backdrop-blur-md rounded-xl px-1.5 py-2">
        <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">New</span>
        <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Layer</span>
        <span className="text-xs text-white font-semibold tabular-nums">{activeLayer}</span>
        <div className="w-6 h-px bg-white/20 my-0.5" />
        <button
          className={btnClass}
          onClick={() => setActiveLayer(activeLayer + 1)}
          disabled={activeLayer >= totalLayers - 1}
          title="Increase active layer"
        >
          <ChevronUp size={16} />
        </button>
        <button
          className={btnClass}
          onClick={() => setActiveLayer(activeLayer - 1)}
          disabled={activeLayer <= 0}
          title="Decrease active layer"
        >
          <ChevronDown size={16} />
        </button>
      </div>
    )
  }

  const atTop = flower.layerIndex >= totalLayers - 1
  const atBottom = flower.layerIndex <= 0

  return (
    <div className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-1 bg-black/70 backdrop-blur-md rounded-xl px-1.5 py-2">
      <span className="text-[10px] text-neutral-400 font-medium uppercase tracking-wider">Layer</span>
      <span className="text-xs text-white font-semibold tabular-nums">{flower.layerIndex}</span>

      <div className="w-6 h-px bg-white/20 my-0.5" />

      <button
        className={btnClass}
        onClick={() => bringToFront(selectedFlowerId)}
        title="Bring to front"
        disabled={atTop}
      >
        <ChevronsUp size={16} />
      </button>
      <button
        className={btnClass}
        onClick={() => moveLayerForward(selectedFlowerId)}
        title="Move forward"
        disabled={atTop}
      >
        <ChevronUp size={16} />
      </button>
      <button
        className={btnClass}
        onClick={() => moveLayerBackward(selectedFlowerId)}
        title="Move backward"
        disabled={atBottom}
      >
        <ChevronDown size={16} />
      </button>
      <button
        className={btnClass}
        onClick={() => sendToBack(selectedFlowerId)}
        title="Send to back"
        disabled={atBottom}
      >
        <ChevronsDown size={16} />
      </button>
    </div>
  )
}
