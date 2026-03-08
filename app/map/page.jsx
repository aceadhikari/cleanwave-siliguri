'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import MapWrapper from '@/components/MapWrapper'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626', warning: '#d97706' }

const STATUS_FILTERS = ['All', 'dirty', 'drive_planned', 'in_progress', 'cleaned']
const STATUS_LABELS = { All: '🗺️ All', dirty: '🔴 Dirty', drive_planned: '🟡 Drive Planned', in_progress: '🟠 In Progress', cleaned: '✅ Cleaned' }
const STATUS_COLORS = { dirty: '#dc2626', drive_planned: '#d97706', in_progress: '#ea580c', cleaned: '#16a34a' }
const STATUS_BADGE = {
    dirty: { bg: '#fee2e2', color: '#dc2626', label: '🔴 Dirty' },
    drive_planned: { bg: '#fef9c3', color: '#ca8a04', label: '🟡 Drive Planned' },
    in_progress: { bg: '#ffedd5', color: '#d97706', label: '🟠 In Progress' },
    cleaned: { bg: '#dcfce7', color: '#16a34a', label: '✅ Cleaned' },
}

const DEMO = [
    { id: '1', area_name: 'Sevoke Road Market', waste_type: 'Plastic', status: 'dirty', latitude: 26.73, longitude: 88.39 },
    { id: '2', area_name: 'Mahananda River Bank', waste_type: 'Mixed', status: 'drive_planned', latitude: 26.72, longitude: 88.40 },
    { id: '3', area_name: 'Hill Cart Road', waste_type: 'Construction', status: 'cleaned', latitude: 26.71, longitude: 88.38 },
]

export default function MapPage() {
    const [filter, setFilter] = useState('All')
    const [spots, setSpots] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchSpots = async () => {
            try {
                const { data } = await supabase.from('spots').select('*').order('created_at', { ascending: false })
                setSpots(data?.length ? data : DEMO)
            } catch { setSpots(DEMO) }
            finally { setLoading(false) }
        }
        fetchSpots()
    }, [])

    const filtered = filter === 'All' ? spots : spots.filter(s => s.status === filter)

    return (
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'DM Sans', sans-serif" }}>
            {/* Header */}
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px' }}>
                <Link href="/" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '8px' }}>← Back</Link>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, margin: 0 }}>🗺️ Spot Map</h1>
                <p style={{ color: T.muted, fontSize: '14px', marginTop: '4px' }}>All reported locations in Siliguri area</p>
            </div>

            {/* Filter Chips */}
            <div style={{ padding: '14px 24px', overflowX: 'auto', display: 'flex', gap: '8px', borderBottom: `1px solid ${T.border}`, background: '#fff' }}>
                {STATUS_FILTERS.map(f => (
                    <div key={f} onClick={() => setFilter(f)} style={{ flexShrink: 0, padding: '7px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, background: filter === f ? T.accent : '#fff', color: filter === f ? '#fff' : T.muted, border: `1px solid ${filter === f ? T.accent : T.border}` }}>
                        {STATUS_LABELS[f]}
                    </div>
                ))}
            </div>

            {/* Map */}
            <div style={{ height: '50vh', minHeight: '300px' }}>
                <MapWrapper
                    spots={filtered.map(s => ({ ...s, latitude: Number(s.latitude), longitude: Number(s.longitude) }))}
                    center={[26.7271, 88.3953]}
                    zoom={13}
                />
            </div>

            {/* Spot List */}
            <div style={{ padding: '24px', background: T.surface }}>
                <h2 style={{ fontSize: '16px', fontWeight: 700, color: T.text, marginBottom: '16px' }}>
                    {filtered.length} spot{filtered.length !== 1 ? 's' : ''} found
                </h2>
                {filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: T.muted }}>No spots found for this filter. 🌱</div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {filtered.map(spot => {
                            const badge = STATUS_BADGE[spot.status] || STATUS_BADGE.dirty
                            return (
                                <div key={spot.id} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                                    <div>
                                        <div style={{ fontWeight: 700, color: T.text, fontSize: '15px' }}>{spot.area_name}</div>
                                        <div style={{ display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap' }}>
                                            <span style={{ background: T.accentLight, color: T.accent, fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{spot.waste_type}</span>
                                            <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{badge.label}</span>
                                        </div>
                                    </div>
                                    <Link href={`/spots/${spot.id}`} style={{ color: T.accent, fontSize: '13px', fontWeight: 600 }}>View →</Link>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
