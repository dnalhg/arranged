import { create } from 'zustand'

interface UIState {
  activeSidebarTab: string
  isPanelOpen: boolean
  activeCategory: string | null
  searchQuery: string

  setActiveSidebarTab: (tab: string) => void
  togglePanel: () => void
  setPanelOpen: (open: boolean) => void
  setActiveCategory: (category: string | null) => void
  setSearchQuery: (query: string) => void
}

export const useUIStore = create<UIState>()((set) => ({
  activeSidebarTab: 'flowers',
  isPanelOpen: true,
  activeCategory: null,
  searchQuery: '',

  setActiveSidebarTab: (tab) => set({ activeSidebarTab: tab }),
  togglePanel: () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
  setPanelOpen: (open) => set({ isPanelOpen: open }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}))
