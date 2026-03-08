'use client'

import { useAuth } from '@/lib/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()
    const router = useRouter()

    useEffect(() => {
        if (!loading && !user) router.push('/auth')
    }, [user, loading, router])

    if (loading) return (
        <div style={{ minHeight: '100vh', background: '#f4f9f4', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16a34a', fontSize: '18px', fontFamily: "'DM Sans', sans-serif" }}>
            🌊 Loading...
        </div>
    )

    if (!user) return null
    return children
}
