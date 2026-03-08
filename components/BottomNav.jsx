'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/lib/AuthContext'

const TABS = [
    { id: 'Home', icon: '🏠', label: 'Home', href: '/' },
    { id: 'Map', icon: '🗺️', label: 'Map', href: '/map' },
    { id: 'Report', icon: '📍', label: 'Report', href: '/report', protected: true },
    { id: 'Groups', icon: '👥', label: 'Groups', href: '/groups' },
    { id: 'Profile', icon: '👤', label: 'Profile', href: '/profile', protected: true },
]

export default function BottomNav() {
    const [isVisible, setIsVisible] = useState(false)
    const router = useRouter()
    const pathname = usePathname()
    const { user } = useAuth()

    useEffect(() => {
        const onResize = () => setIsVisible(window.innerWidth < 768)
        onResize()
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [])

    if (!isVisible) return null

    const getActive = () => {
        if (pathname === '/') return 'Home'
        const match = TABS.find(t => t.href !== '/' && pathname.startsWith(t.href))
        return match?.id || 'Home'
    }
    const active = getActive()

    return (
        <nav style={{
            position: 'fixed', bottom: 0, left: 0, right: 0,
            background: '#ffffff', borderTop: '1px solid #e0ede0',
            boxShadow: '0 -2px 8px rgba(0,0,0,0.06)',
            display: 'flex', justifyContent: 'space-around',
            padding: '8px 0 12px', zIndex: 999
        }}>
            {TABS.map(tab => {
                const isActive = active === tab.id
                return (
                    <div
                        key={tab.id}
                        onClick={() => {
                            if (tab.protected && !user) router.push('/auth')
                            else router.push(tab.href)
                        }}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', padding: '6px 12px', cursor: 'pointer', color: isActive ? '#16a34a' : '#9ca3af', flex: 1 }}
                    >
                        <span style={{ fontSize: '20px' }}>{tab.icon}</span>
                        <span style={{ fontSize: '10px', fontWeight: 600, color: isActive ? '#16a34a' : '#9ca3af' }}>{tab.label}</span>
                    </div>
                )
            })}
        </nav>
    )
}
