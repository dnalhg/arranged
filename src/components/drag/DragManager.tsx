import { useEffect, useCallback, type ReactNode } from 'react'
import { useDragStore } from '../../store/dragStore'
import { useBouquetStore } from '../../store/bouquetStore'
import { canvasBridge } from '../../store/canvasBridge'
import { screenToWorld } from '../../utils/screenToWorld'

export function DragManager({ children }: { children: ReactNode }) {
  const handlePointerMove = useCallback((e: PointerEvent) => {
    const { isDragging } = useDragStore.getState()
    if (!isDragging) return
    useDragStore.getState().updateDragPosition(e.clientX, e.clientY)

    const canvasEl = canvasBridge.domElement
    if (canvasEl) {
      const rect = canvasEl.getBoundingClientRect()
      const isOver =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      useDragStore.getState().setOverCanvas(isOver)
    }
  }, [])

  const handlePointerUp = useCallback((e: PointerEvent) => {
    const { isDragging, isOverCanvas, draggedAssetId } = useDragStore.getState()
    if (!isDragging) return

    if (isOverCanvas && draggedAssetId) {
      const camera = canvasBridge.camera
      const canvasEl = canvasBridge.domElement
      if (camera && canvasEl) {
        const rect = canvasEl.getBoundingClientRect()
        const activeLayer = useBouquetStore.getState().activeLayer
        const planeZ = activeLayer * 0.1
        const worldPos = screenToWorld(e.clientX, e.clientY, camera, rect, planeZ)

        if (worldPos) {
          useBouquetStore.getState().addFlower(draggedAssetId, [worldPos.x, worldPos.y, planeZ])
        }
      }
    }

    useDragStore.getState().endDrag()
  }, [])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      const { isDragging } = useDragStore.getState()
      if (isDragging) {
        useDragStore.getState().cancelDrag()
      }
    }
  }, [])

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handlePointerMove, handlePointerUp, handleKeyDown])

  return <>{children}</>
}
