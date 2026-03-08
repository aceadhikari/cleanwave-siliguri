'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626' }

const STATUS_BADGE = {
    dirty: { bg: '#fee2e2', color: '#dc2626', label: '🔴 Dirty' },
    drive_planned: { bg: '#fef9c3', color: '#ca8a04', label: '🟡 Drive Planned' },
    in_progress: { bg: '#ffedd5', color: '#d97706', label: '🟠 In Progress' },
    cleaned: { bg: '#dcfce7', color: '#16a34a', label: '✅ Cleaned' },
}

export default function SpotDetailPage({ params }) {
    const { id } = params
    const { user } = useAuth()
    const [spot, setSpot] = useState(null)
    const [loading, setLoading] = useState(true)
    const [confirming, setConfirming] = useState(false)
    const [confirmed, setConfirmed] = useState(false)
    const [confirmCount, setConfirmCount] = useState(0)

    useEffect(() => {
        const fetchSpot = async () => {
            try {
                const { data } = await supabase.from('spots').select('*, users(name)').eq('id', id).single()
                setSpot(data)
                const { count } = await supabase.from('spot_confirmations').select('*', { count: 'exact', head: true }).eq('spot_id', id)
                setConfirmCount(count || 0)
                if (user) {
                    const { data: myConf } = await supabase.from('spot_confirmations').select('id').eq('spot_id', id).eq('user_id', user.id).single()
                    setConfirmed(!!myConf)
                }
            } catch { } finally { setLoading(false) }
        }
        fetchSpot()
    }, [id, user])

    const handleConfirm = async () => {
        if (!user) return
        setConfirming(true)
        await supabase.from('spot_confirmations').insert({ spot_id: id, user_id: user.id })
        setConfirmed(true)
        setConfirmCount(c => c + 1)
        setConfirming(false)
    }

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted }}>Loading...</div>
    if (!spot) return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: T.muted }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🔍</div>
            <p>Spot not found.</p>
            <Link href="/spots" style={{ color: T.accent, fontWeight: 600 }}>← Back to Spots</Link>
        </div>
    )

    const badge = STATUS_BADGE[spot.status] || STATUS_BADGE.dirty

    return (
        <div style={{ minHeight: '100vh', background: T.surface, fontFamily: "'DM Sans', sans-serif", paddingBottom: '80px' }}>
            {spot.photo_url ? (
                <img src={spot.photo_url} alt="Spot" style={{ width: '100%', maxHeight: '300px', objectFit: 'cover' }} />
            ) : (
                <div style={{ height: '200px', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '60px' }}>🗑️</div>
            )}

            <div style={{ padding: '24px', maxWidth: '700px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <Link href="/spots" style={{ color: T.muted, fontSize: '14px' }}>← Back to Spots</Link>

                <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <h1 style={{ fontSize: '20px', fontWeight: 800, color: T.text, marginBottom: '8px' }}>{spot.area_name}</h1>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                        <span style={{ background: T.accentLight, color: T.accent, fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{spot.waste_type}</span>
                        <span style={{ background: badge.bg, color: badge.color, fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{badge.label}</span>
                    </div>
                    {spot.description && <p style={{ color: '#374151', fontSize: '14px', lineHeight: 1.6 }}>{spot.description}</p>}
                    <div style={{ fontSize: '13px', color: T.muted, marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span>Reported by: <strong style={{ color: T.text }}>{spot.users?.name || 'Anonymous'}</strong></span>
                        <span>Date: {new Date(spot.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                </div>

                {/* Confirm */}
                <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', fontWeight: 800, color: T.accent }}>{confirmCount}</div>
                    <div style={{ color: T.muted, fontSize: '13px', marginBottom: '16px' }}>people confirmed this spot</div>
                    {user ? (
                        <button onClick={handleConfirm} disabled={confirmed || confirming} style={{ background: confirmed ? T.surface : T.accent, color: confirmed ? T.muted : '#fff', border: `1px solid ${confirmed ? T.border : T.accent}`, borderRadius: '8px', padding: '12px 24px', fontWeight: 600, cursor: confirmed ? 'default' : 'pointer', fontSize: '14px' }}>
                            {confirmed ? 'You confirmed this ✓' : confirming ? 'Confirming...' : 'I Confirm This Spot'}
                        </button>
                    ) : (
                        <Link href="/auth" style={{ display: 'inline-block', background: T.accent, color: '#fff', borderRadius: '8px', padding: '12px 24px', fontWeight: 600, fontSize: '14px' }}>Login to Confirm</Link>
                    )}
                </div>

                <Link href="/report" style={{ display: 'block', textAlign: 'center', background: '#f0fdf4', border: `1px solid ${T.accent}`, color: T.accent, borderRadius: '10px', padding: '14px', fontWeight: 600 }}>
                    + Report a Drive Here
                </Link>
            </div>
        </div>
    )
}
