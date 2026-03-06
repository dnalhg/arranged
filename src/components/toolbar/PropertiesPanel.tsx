import { Trash2 } from 'lucide-react'
import { useBouquetStore } from '../../store/bouquetStore'
import { getFlowerAsset } from '../../data/flowerCatalog'

export function PropertiesPanel() {
  const selectedFlowerId = useBouquetStore((s) => s.selectedFlowerId)
  const flower = useBouquetStore((s) =>
    s.selectedFlowerId ? s.flowers.find((f) => f.instanceId === s.selectedFlowerId) : null
  )
  const updateFlower = useBouquetStore((s) => s.updateFlower)
  const removeFlower = useBouquetStore((s) => s.removeFlower)
  const pushHistory = useBouquetStore((s) => s.pushHistory)

  if (!selectedFlowerId || !flower) return null

  const asset = getFlowerAsset(flower.assetId)
  const tiltDeg = Math.round((flower.rotation[2] * 180) / Math.PI)
  const spinDeg = Math.round((flower.rotation[1] * 180) / Math.PI)

  function handleTiltChange(e: React.ChangeEvent<HTMLInputElement>) {
    const deg = Number(e.target.value)
    const rad = (deg * Math.PI) / 180
    const rot: [number, number, number] = [flower!.rotation[0], flower!.rotation[1], rad]
    updateFlower(selectedFlowerId!, { rotation: rot })
  }

  function handleSpinChange(e: React.ChangeEvent<HTMLInputElement>) {
    const deg = Number(e.target.value)
    const rad = (deg * Math.PI) / 180
    const rot: [number, number, number] = [flower!.rotation[0], rad, flower!.rotation[2]]
    updateFlower(selectedFlowerId!, { rotation: rot })
  }

  function handleScaleChange(e: React.ChangeEvent<HTMLInputElement>) {
    updateFlower(selectedFlowerId!, { scale: Number(e.target.value) })
  }

  function handleSliderCommit() {
    pushHistory()
  }

  function handleDelete() {
    removeFlower(selectedFlowerId!)
  }

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-black/70 backdrop-blur-md rounded-xl px-4 py-3">
      <span className="text-sm text-white font-medium min-w-[80px]">
        {asset?.name ?? 'Flower'}
      </span>

      <div className="flex items-center gap-2">
        <label className="text-[11px] text-neutral-400">Tilt</label>
        <input
          type="range"
          min={-180}
          max={180}
          value={tiltDeg}
          onChange={handleTiltChange}
          onMouseUp={handleSliderCommit}
          onTouchEnd={handleSliderCommit}
          className="w-20 accent-emerald-400"
        />
        <span className="text-xs text-neutral-300 tabular-nums w-10 text-right">{tiltDeg}&deg;</span>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-[11px] text-neutral-400">Spin</label>
        <input
          type="range"
          min={0}
          max={360}
          value={spinDeg < 0 ? spinDeg + 360 : spinDeg}
          onChange={handleSpinChange}
          onMouseUp={handleSliderCommit}
          onTouchEnd={handleSliderCommit}
          className="w-20 accent-emerald-400"
        />
        <span className="text-xs text-neutral-300 tabular-nums w-10 text-right">{spinDeg < 0 ? spinDeg + 360 : spinDeg}&deg;</span>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-[11px] text-neutral-400">Scale</label>
        <input
          type="range"
          min={0.2}
          max={3}
          step={0.1}
          value={flower.scale}
          onChange={handleScaleChange}
          onMouseUp={handleSliderCommit}
          onTouchEnd={handleSliderCommit}
          className="w-20 accent-emerald-400"
        />
        <span className="text-xs text-neutral-300 tabular-nums w-10 text-right">{flower.scale.toFixed(1)}</span>
      </div>

      <div className="w-px h-6 bg-white/20" />

      <button
        className="p-2 rounded-lg hover:bg-red-500/20 text-neutral-300 hover:text-red-400 transition-colors"
        onClick={handleDelete}
        title="Delete flower"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}
