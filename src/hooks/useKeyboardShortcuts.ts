import { useEffect } from 'react'
import { useBouquetStore } from '../store/bouquetStore'

export function useKeyboardShortcuts() {
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      // Don't handle shortcuts when typing in inputs
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return
      }

      const mod = e.metaKey || e.ctrlKey
      const state = useBouquetStore.getState()

      // Ctrl/Cmd+Shift+Z or Ctrl+Y: Redo
      if ((mod && e.shiftKey && e.key === 'z') || (mod && e.key === 'y')) {
        e.preventDefault()
        state.redo()
        return
      }

      // Ctrl/Cmd+Z: Undo
      if (mod && e.key === 'z') {
        e.preventDefault()
        state.undo()
        return
      }

      // Delete or Backspace: remove selected flower
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (state.selectedFlowerId) {
          e.preventDefault()
          state.removeFlower(state.selectedFlowerId)
        }
        return
      }

      // [ : move layer backward
      if (e.key === '[') {
        if (state.selectedFlowerId) {
          e.preventDefault()
          state.moveLayerBackward(state.selectedFlowerId)
        }
        return
      }

      // ] : move layer forward
      if (e.key === ']') {
        if (state.selectedFlowerId) {
          e.preventDefault()
          state.moveLayerForward(state.selectedFlowerId)
        }
        return
      }

      // Escape: deselect
      if (e.key === 'Escape') {
        e.preventDefault()
        state.selectFlower(null)
        return
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
