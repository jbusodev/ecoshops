'use client'
import { MapIcon, ListIcon } from 'lucide-react'
import { usePathname } from 'next/navigation'

interface ViewToggleProps {
    view: 'map' | 'list'
    onChange: (_view: 'map' | 'list') => void
}

export function ViewToggleButton({ view, onChange }: ViewToggleProps) {
    const pathname = usePathname()
    return (
        <div className={`flex lg:hidden items-center space-x-2 bg-gray-100 p-1 rounded-lg absolute z-10 transition-all scale-90 ${view === 'map' ? ' top-16 right-0' : pathname.includes('profile') ? 'bottom-2 left-2' : 'top-4 right-0'}`}>
            <button
                onClick={() => onChange('map')}
                className={`flex items-center px-3 py-2 rounded-md transition-colors ${view === 'map'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
            >
                <MapIcon className="w-5 h-5 mr-2" />
                Map
            </button>
            <button
                onClick={() => onChange('list')}
                className={`flex items-center px-3 py-2 rounded-md transition-colors ${view === 'list'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                    }`}
            >
                <ListIcon className="w-5 h-5 mr-2" />
                List
            </button>
        </div>
    )
}