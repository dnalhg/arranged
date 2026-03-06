import { useBouquetStore } from '../store/bouquetStore'

const STORAGE_KEY = 'arranged-save'

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function useExport() {
  function exportPNG() {
    const store = useBouquetStore.getState()
    const prevSelected = store.selectedFlowerId
    store.selectFlower(null)
    // need a frame delay for R3F to render without selection
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const canvas = document.querySelector('canvas') as HTMLCanvasElement | null
        if (!canvas) return
        const dataUrl = canvas.toDataURL('image/png')
        const a = document.createElement('a')
        a.href = dataUrl
        a.download = 'bouquet.png'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        if (prevSelected) store.selectFlower(prevSelected)
      })
    })
  }

  function saveArrangement() {
    const flowers = useBouquetStore.getState().flowers
    const json = JSON.stringify(flowers, null, 2)
    localStorage.setItem(STORAGE_KEY, json)
    downloadFile(json, 'bouquet.json', 'application/json')
  }

  function loadArrangement() {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const flowers = JSON.parse(saved)
        useBouquetStore.getState().loadArrangement(flowers)
      } catch {
        // Invalid JSON in storage, ignore
      }
    }
  }

  function loadFromFile(file: File) {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const flowers = JSON.parse(e.target?.result as string)
        useBouquetStore.getState().loadArrangement(flowers)
      } catch {
        // Invalid JSON file, ignore
      }
    }
    reader.readAsText(file)
  }

  return { exportPNG, saveArrangement, loadArrangement, loadFromFile }
}
