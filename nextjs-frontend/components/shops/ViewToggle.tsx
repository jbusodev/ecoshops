'use client'
import { useShopsContext } from '@/context/ShopContext'
import { useView } from '@/context/ViewContext'
import { MapIcon, ListIcon } from 'lucide-react'
import { usePathname } from 'i18n/routing';

export function ViewToggle({ className }: { className?: string; }) {
    const pathname = usePathname()
    const { view, setView } = useView()
    const { setIsPickingLocation } = useShopsContext()
    return (
        pathname.includes('shops') || pathname.includes('profile') ?
            <div className={`flex lg:hidden items-center max-w-7xl px-4 lg:px-8 ${className}`}>
            {view === 'list' ?
                <button onClick={() => setView('map')}>
                    <MapIcon className="w-8 h-auto" />
                </button> :
                <button onClick={() => {
                    setView('list')
                    setIsPickingLocation(false)
                }}>
                    < ListIcon className="w-8 h-auto" />
                </button>}
            </div> : null
    )
}