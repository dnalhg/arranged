import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { nanoid } from 'nanoid'
import type { FlowerInstance } from '../types/flower'

interface HistoryEntry {
  flowers: FlowerInstance[]
}

interface BouquetState {
  flowers: FlowerInstance[]
  selectedFlowerId: string | null
  totalLayers: number
  activeLayer: number
  history: HistoryEntry[]
  historyIndex: number

  addFlower: (assetId: string, position: [number, number, number], layerIndex?: number) => void
  removeFlower: (instanceId: string) => void
  updateFlower: (instanceId: string, updates: Partial<FlowerInstance>) => void
  selectFlower: (instanceId: string | null) => void
  moveLayerForward: (instanceId: string) => void
  moveLayerBackward: (instanceId: string) => void
  bringToFront: (instanceId: string) => void
  sendToBack: (instanceId: string) => void
  undo: () => void
  redo: () => void
  pushHistory: () => void
  setActiveLayer: (layer: number) => void
  loadArrangement: (flowers: FlowerInstance[]) => void
  clearArrangement: () => void
}

function migrateFlower(f: any): FlowerInstance {
  return {
    ...f,
    rotation: typeof f.rotation === 'number'
      ? [0, 0, f.rotation] as [number, number, number]
      : f.rotation,
  }
}

export const useBouquetStore = create<BouquetState>()(
  immer((set, get) => ({
    flowers: [],
    selectedFlowerId: null,
    totalLayers: 5,
    activeLayer: 2,
    history: [{ flowers: [] }],
    historyIndex: 0,

    pushHistory: () =>
      set((state) => {
        const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
        state.history = state.history.slice(0, state.historyIndex + 1)
        state.history.push(newEntry)
        state.historyIndex = state.history.length - 1
      }),

    addFlower: (assetId, position, layerIndex) =>
      set((state) => {
        const layer = layerIndex ?? state.activeLayer
        const instance: FlowerInstance = {
          instanceId: nanoid(),
          assetId,
          position: [position[0], position[1], layer * 0.1],
          rotation: [0, 0, 0],
          scale: 1,
          layerIndex: layer,
        }
        state.flowers.push(instance)
        state.selectedFlowerId = instance.instanceId
        // push history
        const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
        state.history = state.history.slice(0, state.historyIndex + 1)
        state.history.push(newEntry)
        state.historyIndex = state.history.length - 1
      }),

    removeFlower: (instanceId) =>
      set((state) => {
        state.flowers = state.flowers.filter((f) => f.instanceId !== instanceId)
        if (state.selectedFlowerId === instanceId) {
          state.selectedFlowerId = null
        }
        const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
        state.history = state.history.slice(0, state.historyIndex + 1)
        state.history.push(newEntry)
        state.historyIndex = state.history.length - 1
      }),

    updateFlower: (instanceId, updates) =>
      set((state) => {
        const flower = state.flowers.find((f) => f.instanceId === instanceId)
        if (flower) {
          Object.assign(flower, updates)
        }
      }),

    selectFlower: (instanceId) =>
      set((state) => {
        state.selectedFlowerId = instanceId
      }),

    moveLayerForward: (instanceId) =>
      set((state) => {
        const flower = state.flowers.find((f) => f.instanceId === instanceId)
        if (flower && flower.layerIndex < state.totalLayers - 1) {
          flower.layerIndex += 1
          flower.position[2] = flower.layerIndex * 0.1
          const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
          state.history = state.history.slice(0, state.historyIndex + 1)
          state.history.push(newEntry)
          state.historyIndex = state.history.length - 1
        }
      }),

    moveLayerBackward: (instanceId) =>
      set((state) => {
        const target = state.flowers.find((f) => f.instanceId === instanceId)
        if (target && target.layerIndex > 0) {
          target.layerIndex -= 1
          target.position[2] = target.layerIndex * 0.1
          const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
          state.history = state.history.slice(0, state.historyIndex + 1)
          state.history.push(newEntry)
          state.historyIndex = state.history.length - 1
        }
      }),

    bringToFront: (instanceId) =>
      set((state) => {
        const flower = state.flowers.find((f) => f.instanceId === instanceId)
        if (flower) {
          flower.layerIndex = state.totalLayers - 1
          flower.position[2] = flower.layerIndex * 0.1
          const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
          state.history = state.history.slice(0, state.historyIndex + 1)
          state.history.push(newEntry)
          state.historyIndex = state.history.length - 1
        }
      }),

    sendToBack: (instanceId) =>
      set((state) => {
        const flower = state.flowers.find((f) => f.instanceId === instanceId)
        if (flower) {
          flower.layerIndex = 0
          flower.position[2] = 0
          const newEntry = { flowers: JSON.parse(JSON.stringify(state.flowers)) }
          state.history = state.history.slice(0, state.historyIndex + 1)
          state.history.push(newEntry)
          state.historyIndex = state.history.length - 1
        }
      }),

    undo: () =>
      set((state) => {
        if (state.historyIndex > 0) {
          state.historyIndex -= 1
          state.flowers = JSON.parse(
            JSON.stringify(state.history[state.historyIndex].flowers)
          )
          // Keep selection if the flower still exists
          if (state.selectedFlowerId && !state.flowers.find((f) => f.instanceId === state.selectedFlowerId)) {
            state.selectedFlowerId = null
          }
        }
      }),

    redo: () =>
      set((state) => {
        if (state.historyIndex < state.history.length - 1) {
          state.historyIndex += 1
          state.flowers = JSON.parse(
            JSON.stringify(state.history[state.historyIndex].flowers)
          )
          // Keep selection if the flower still exists
          if (state.selectedFlowerId && !state.flowers.find((f) => f.instanceId === state.selectedFlowerId)) {
            state.selectedFlowerId = null
          }
        }
      }),

    setActiveLayer: (layer) =>
      set((state) => {
        state.activeLayer = Math.max(0, Math.min(layer, state.totalLayers - 1))
      }),

    loadArrangement: (flowers) =>
      set((state) => {
        state.flowers = flowers.map(migrateFlower)
        state.selectedFlowerId = null
        state.history = [{ flowers: JSON.parse(JSON.stringify(state.flowers)) }]
        state.historyIndex = 0
      }),

    clearArrangement: () =>
      set((state) => {
        state.flowers = []
        state.selectedFlowerId = null
        state.history = [{ flowers: [] }]
        state.historyIndex = 0
      }),
  }))
)
