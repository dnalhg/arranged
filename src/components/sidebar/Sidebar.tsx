import { Flower2, Flower, Cherry, Leaf, Sparkles, Info, type LucideIcon } from 'lucide-react'
import { useUIStore } from '../../store/uiStore'
import { SidebarIcon } from './SidebarIcon'

const categoryIcons: Record<string, LucideIcon> = {
  roses: Flower2,
  tulips: Flower,
  lilies: Cherry,
  greenery: Leaf,
  fillers: Sparkles,
}

import { categories } from '../../data/categories'

export function Sidebar() {
  const activeCategory = useUIStore((s) => s.activeCategory)
  const isPanelOpen = useUIStore((s) => s.isPanelOpen)
  const setActiveCategory = useUIStore((s) => s.setActiveCategory)
  const setPanelOpen = useUIStore((s) => s.setPanelOpen)

  const handleCategoryClick = (categoryId: string) => {
    if (activeCategory === categoryId && isPanelOpen) {
      setPanelOpen(false)
    } else {
      setActiveCategory(categoryId)
      setPanelOpen(true)
    }
  }

  return (
    <div className="flex flex-col h-full w-14 min-w-14 bg-neutral-900 border-r border-neutral-800 z-20">
      <div className="flex flex-col flex-1 pt-2 gap-1">
        {categories.map((cat) => (
          <SidebarIcon
            key={cat.id}
            icon={categoryIcons[cat.id] ?? Flower2}
            label={cat.name}
            active={activeCategory === cat.id && isPanelOpen}
            onClick={() => handleCategoryClick(cat.id)}
          />
        ))}
      </div>
      <div className="pb-2">
        <SidebarIcon
          icon={Info}
          label="Info"
          active={false}
          onClick={() => {}}
        />
      </div>
    </div>
  )
}
