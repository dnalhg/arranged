import { useMemo } from 'react'
import { useUIStore } from '../../store/uiStore'
import { flowerCatalog, getFlowersByCategory } from '../../data/flowerCatalog'
import { categories } from '../../data/categories'
import { FlowerCard } from './FlowerCard'

export function CategoryGrid() {
  const activeCategory = useUIStore((s) => s.activeCategory)
  const searchQuery = useUIStore((s) => s.searchQuery)

  const flowers = useMemo(() => {
    const query = searchQuery.toLowerCase().trim()

    if (query) {
      const all = activeCategory ? getFlowersByCategory(activeCategory) : flowerCatalog
      return all.filter((f) => f.name.toLowerCase().includes(query))
    }

    if (activeCategory) {
      return getFlowersByCategory(activeCategory)
    }

    return flowerCatalog
  }, [activeCategory, searchQuery])

  // When showing all flowers (no active category and no search), group by category
  if (!activeCategory && !searchQuery.trim()) {
    return (
      <div className="flex flex-col gap-4 p-3 overflow-y-auto flex-1">
        {categories.map((cat) => {
          const catFlowers = getFlowersByCategory(cat.id)
          if (catFlowers.length === 0) return null
          return (
            <div key={cat.id}>
              <h3 className="text-xs font-medium text-neutral-400 uppercase tracking-wider mb-2">
                {cat.name}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {catFlowers.map((flower) => (
                  <FlowerCard key={flower.id} flower={flower} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex flex-col p-3 overflow-y-auto flex-1">
      {flowers.length === 0 ? (
        <p className="text-sm text-neutral-500 text-center mt-6">No flowers found</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {flowers.map((flower) => (
            <FlowerCard key={flower.id} flower={flower} />
          ))}
        </div>
      )}
    </div>
  )
}
