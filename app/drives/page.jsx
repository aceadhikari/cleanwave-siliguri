'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626', warning: '#d97706' }

const STATUS_BADGE = {
    upcoming: { bg: '#dcfce7', color: '#16a34a', label: '🟢 Upcoming' },
    active: { bg: '#dcfce7', color: '#16a34a', label: '🟢 Active' },
    completed: { bg: '#f3f4f6', color: '#6b7280', label: '✅ Completed' },
}

const DEMO_DRIVES = [
    { id: '1', title: 'Sevoke Road Cleanup', location: 'Sevoke Road Market', date: '2025-03-15', time: '9:00 AM', group_name: 'Siliguri Green Warriors', volunteers_joined: 8, target_volunteers: 15, status: 'upcoming' },
    { id: '2', title: 'Mahananda Bank Drive', location: 'Mahananda River Bank', date: '2025-03-20', time: '7:00 AM', group_name: 'Mahananda Saviours', volunteers_joined: 12, target_volunteers: 20, status: 'upcoming' },
]

const FILTERS = ['All', 'Upcoming', 'Active', 'Completed']

export default function DrivesPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [filter, setFilter] = useState('All')
    const [drives, setDrives] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchDrives = async () => {
            try {
                const { data } = await supabase.from('drives').select('*, spots(area_name), groups(name)').order('date', { ascending: true })
                const mapped = data?.map(d => ({ ...d, location: d.spots?.area_name || 'Siliguri', group_name: d.groups?.name })) || []
                setDrives(mapped.length ? mapped : DEMO_DRIVES)
            } catch { setDrives(DEMO_DRIVES) }
            finally { setLoading(false) }
        }
        fetchDrives()
    }, [])

    const filtered = filter === 'All' ? drives : drives.filter(d => d.status?.toLowerCase() === filter.toLowerCase())

    return (
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'DM Sans', sans-serif" }}>
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px' }}>
                <Link href="/" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '6px' }}>← Back</Link>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, margin: 0 }}>🏃 Cleanup Drives</h1>
                <p style={{ color: T.muted, fontSize: '14px', marginTop: '4px' }}>Upcoming and active cleanups near Siliguri</p>
            </div>

            <div style={{ padding: '14px 24px', overflowX: 'auto', display: 'flex', gap: '8px', borderBottom: `1px solid ${T.border}`, background: T.surface }}>
                {FILTERS.map(f => (
                    <div key={f} onClick={() => setFilter(f)} style={{ flexShrink: 0, padding: '7px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, background: filter === f ? T.accent : '#fff', color: filter === f ? '#fff' : T.muted, border: `1px solid ${filter === f ? T.accent : T.border}` }}>{f}</div>
                ))}
            </div>

            <div style={{ padding: '24px' }}>
                {loading ? <div style={{ textAlign: 'center', color: T.muted, padding: '40px' }}>Loading...</div>
                    : filtered.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px 24px', color: T.muted }}>
                            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🌱</div>
                            <p>No drives scheduled yet.</p>
                            <p style={{ fontSize: '14px' }}>Report a dirty spot to get one started!</p>
                            <Link href={user ? '/report' : '/auth'} style={{ display: 'inline-block', marginTop: '16px', background: T.accent, color: '#fff', borderRadius: '8px', padding: '12px 24px', fontWeight: 600 }}>Report a Spot</Link>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '700px', margin: '0 auto' }}>
                            {filtered.map(drive => {
                                const badge = STATUS_BADGE[drive.status] || STATUS_BADGE.upcoming
                                const pct = Math.min(100, Math.round(((drive.volunteers_joined || 0) / (drive.target_volunteers || 1)) * 100))
                                return (
                                    <div key={drive.id} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                                            <div style={{ fontWeight: 700, fontSize: '16px', color: T.text }}>{drive.title}</div>
                                            <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600, flexShrink: 0, marginLeft: '10px' }}>{badge.label}</span>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', color: T.muted, fontSize: '13px', marginBottom: '12px' }}>
                                            <span>📍 {drive.location}</span>
                                            <span>📅 {drive.date} {drive.time && `at ${drive.time}`}</span>
                                            {drive.group_name && <span>👥 {drive.group_name}</span>}
                                        </div>
                                        <div style={{ marginBottom: '14px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: T.muted, marginBottom: '6px' }}>
                                                <span>Volunteers: {drive.volunteers_joined || 0} / {drive.target_volunteers || '?'}</span>
                                                <span>{pct}%</span>
                                            </div>
                                            <div style={{ height: '6px', background: '#e5e7eb', borderRadius: '3px' }}>
                                                <div style={{ height: '100%', width: `${pct}%`, background: T.accent, borderRadius: '3px', transition: 'width 0.3s' }} />
                                            </div>
                                        </div>
                                        <button onClick={() => router.push(user ? '#' : '/auth')} style={{ width: '100%', background: T.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '10px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
                                            {user ? 'Join Drive' : 'Login to Join'}
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    )}
            </div>
        </div>
    )
}
