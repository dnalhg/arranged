import { create } from 'zustand'

interface DragState {
  isDragging: boolean
  draggedAssetId: string | null
  isOverCanvas: boolean
  cursorPosition: { clientX: number; clientY: number } | null

  startDrag: (assetId: string) => void
  updateDragPosition: (clientX: number, clientY: number) => void
  setOverCanvas: (isOver: boolean) => void
  endDrag: () => void
  cancelDrag: () => void
}

export const useDragStore = create<DragState>()((set) => ({
  isDragging: false,
  draggedAssetId: null,
  isOverCanvas: false,
  cursorPosition: null,

  startDrag: (assetId) =>
    set({
      isDragging: true,
      draggedAssetId: assetId,
      isOverCanvas: false,
      cursorPosition: null,
    }),

  updateDragPosition: (clientX, clientY) =>
    set({ cursorPosition: { clientX, clientY } }),

  setOverCanvas: (isOver) => set({ isOverCanvas: isOver }),

  endDrag: () =>
    set({
      isDragging: false,
      draggedAssetId: null,
      isOverCanvas: false,
      cursorPosition: null,
    }),

  cancelDrag: () =>
    set({
      isDragging: false,
      draggedAssetId: null,
      isOverCanvas: false,
      cursorPosition: null,
    }),
}))
