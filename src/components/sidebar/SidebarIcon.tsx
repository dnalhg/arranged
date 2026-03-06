import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'

interface SidebarIconProps {
  icon: LucideIcon
  label: string
  active: boolean
  onClick: () => void
}

export function SidebarIcon({ icon: Icon, label, active, onClick }: SidebarIconProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`
        relative flex items-center justify-center w-full h-12
        transition-colors duration-150 cursor-pointer
        ${active
          ? 'bg-neutral-800 text-white border-l-2 border-violet-500'
          : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50 border-l-2 border-transparent'
        }
      `}
      aria-label={label}
    >
      <Icon size={20} strokeWidth={1.8} />
      {hovered && (
        <div className="absolute left-full ml-2 px-2 py-1 rounded bg-neutral-800 text-neutral-200 text-xs whitespace-nowrap z-50 pointer-events-none shadow-lg border border-neutral-700">
          {label}
        </div>
      )}
    </button>
  )
}
