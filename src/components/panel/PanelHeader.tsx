import { X, Search } from 'lucide-react'
import { useUIStore } from '../../store/uiStore'
import { categories } from '../../data/categories'

export function PanelHeader() {
  const activeCategory = useUIStore((s) => s.activeCategory)
  const searchQuery = useUIStore((s) => s.searchQuery)
  const setSearchQuery = useUIStore((s) => s.setSearchQuery)
  const setPanelOpen = useUIStore((s) => s.setPanelOpen)

  const categoryName = categories.find((c) => c.id === activeCategory)?.name ?? 'All Flowers'

  return (
    <div className="flex flex-col gap-3 p-3 border-b border-neutral-800">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-100">{categoryName}</h2>
        <button
          onClick={() => setPanelOpen(false)}
          className="p-1 rounded hover:bg-neutral-700 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
          aria-label="Close panel"
        >
          <X size={16} />
        </button>
      </div>
      <div className="relative">
        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
        <input
          type="text"
          placeholder="Search flowers..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 rounded-md bg-neutral-800 border border-neutral-700 text-sm text-neutral-200 placeholder-neutral-500 outline-none focus:border-violet-500/50 transition-colors"
        />
      </div>
    </div>
  )
}
