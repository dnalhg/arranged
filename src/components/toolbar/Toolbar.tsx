import { useRef } from 'react'
import { Undo2, Redo2, Save, Upload, Download } from 'lucide-react'
import { useBouquetStore } from '../../store/bouquetStore'
import { useExport } from '../../hooks/useExport'

const btnClass =
  'p-2 rounded-lg hover:bg-white/10 text-neutral-300 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-neutral-300'

export function Toolbar() {
  const historyIndex = useBouquetStore((s) => s.historyIndex)
  const historyLength = useBouquetStore((s) => s.history.length)
  const undo = useBouquetStore((s) => s.undo)
  const redo = useBouquetStore((s) => s.redo)
  const { exportPNG, saveArrangement, loadFromFile } = useExport()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const canUndo = historyIndex > 0
  const canRedo = historyIndex < historyLength - 1

  function handleLoad() {
    fileInputRef.current?.click()
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) {
      loadFromFile(file)
      e.target.value = ''
    }
  }

  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-black/70 backdrop-blur-md rounded-xl px-2 py-1.5">
      <button
        className={btnClass}
        onClick={undo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
      >
        <Undo2 size={18} />
      </button>
      <button
        className={btnClass}
        onClick={redo}
        disabled={!canRedo}
        title="Redo (Ctrl+Shift+Z)"
      >
        <Redo2 size={18} />
      </button>

      <div className="w-px h-6 bg-white/20 mx-1" />

      <button
        className={btnClass}
        onClick={saveArrangement}
        title="Save arrangement"
      >
        <Save size={18} />
      </button>
      <button
        className={btnClass}
        onClick={handleLoad}
        title="Load arrangement"
      >
        <Upload size={18} />
      </button>
      <button
        className={btnClass}
        onClick={exportPNG}
        title="Export as PNG"
      >
        <Download size={18} />
      </button>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  )
}
