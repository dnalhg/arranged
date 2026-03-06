export type SidebarTab = 'flowers' | 'search'

export interface DragState {
  isDragging: boolean
  draggedAssetId: string | null
  isOverCanvas: boolean
  cursorPosition: { clientX: number; clientY: number } | null
}
