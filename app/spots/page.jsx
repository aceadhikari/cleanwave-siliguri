'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626', warning: '#d97706' }

const STATUS_ALL = ['All', 'dirty', 'drive_planned', 'in_progress', 'cleaned']
const STATUS_LABELS = { All: 'All', dirty: 'Dirty', drive_planned: 'Drive Planned', in_progress: 'In Progress', cleaned: 'Cleaned' }
const STATUS_BADGE = {
    dirty: { bg: '#fee2e2', color: '#dc2626', label: '🔴 Dirty' },
    drive_planned: { bg: '#fef9c3', color: '#ca8a04', label: '🟡 Drive Planned' },
    in_progress: { bg: '#ffedd5', color: '#d97706', label: '🟠 In Progress' },
    cleaned: { bg: '#dcfce7', color: '#16a34a', label: '✅ Cleaned' },
}

const DEMO = [
    { id: '1', area_name: 'Sevoke Road Market', waste_type: 'Plastic', status: 'dirty', created_at: new Date().toISOString() },
    { id: '2', area_name: 'Mahananda River Bank', waste_type: 'Mixed', status: 'drive_planned', created_at: new Date().toISOString() },
    { id: '3', area_name: 'Hill Cart Road Junction', waste_type: 'Construction', status: 'cleaned', created_at: new Date().toISOString() },
]

export default function SpotsPage() {
    const [spots, setSpots] = useState([])
    const [filter, setFilter] = useState('All')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSpots = async () => {
            try {
                const { data } = await supabase.from('spots').select('*').order('created_at', { ascending: false })
                setSpots(data?.length ? data : DEMO)
            } catch { setSpots(DEMO) } finally { setLoading(false) }
        }
        fetchSpots()
    }, [])

    const filtered = filter === 'All' ? spots : spots.filter(s => s.status === filter)

    return (
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'DM Sans', sans-serif", paddingBottom: '80px' }}>
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px' }}>
                <Link href="/" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '6px' }}>← Back</Link>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, margin: 0 }}>📍 All Reported Spots</h1>
            </div>
            <div style={{ padding: '14px 24px', overflowX: 'auto', display: 'flex', gap: '8px', borderBottom: `1px solid ${T.border}`, background: T.surface }}>
                {STATUS_ALL.map(s => (
                    <div key={s} onClick={() => setFilter(s)} style={{ flexShrink: 0, padding: '7px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, background: filter === s ? T.accent : '#fff', color: filter === s ? '#fff' : T.muted, border: `1px solid ${filter === s ? T.accent : T.border}` }}>
                        {STATUS_LABELS[s]}
                    </div>
                ))}
            </div>
            <div style={{ padding: '24px' }}>
                {loading ? <div style={{ textAlign: 'center', color: T.muted, padding: '40px' }}>Loading...</div>
                    : filtered.length === 0 ? <div style={{ textAlign: 'center', color: T.muted, padding: '60px' }}>No spots found. 🌱</div>
                        : (
                            <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
                                {filtered.map(spot => {
                                    const badge = STATUS_BADGE[spot.status] || STATUS_BADGE.dirty
                                    const icons = { dirty: '🗑️', drive_planned: '🏃', in_progress: '🔄', cleaned: '✅' }
                                    return (
                                        <div key={spot.id} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                                            <div style={{ height: '120px', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px' }}>
                                                {icons[spot.status] || '🗑️'}
                                            </div>
                                            <div style={{ padding: '14px' }}>
                                                <div style={{ fontWeight: 700, color: T.text, fontSize: '15px', marginBottom: '8px' }}>{spot.area_name}</div>
                                                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                                    <span style={{ background: T.accentLight, color: T.accent, fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{spot.waste_type}</span>
                                                    <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{badge.label}</span>
                                                </div>
                                                <Link href={`/spots/${spot.id}`} style={{ color: T.accent, fontSize: '13px', fontWeight: 600 }}>View Details →</Link>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
            </div>
        </div>
    )
}
