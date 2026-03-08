'use client'

import { useState, useEffect } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { useAuth } from '@/lib/AuthContext'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626' }

function getUserTitle(drives) {
    if (drives >= 100) return 'Siliguri Hero 🌍'
    if (drives >= 60) return 'Green Guardian 🦁'
    if (drives >= 30) return 'Eco Warrior 🔥'
    if (drives >= 15) return 'Active Cleaner ⚡'
    if (drives >= 5) return 'Volunteer 🌿'
    return 'Newcomer 🌱'
}

const STATUS_BADGE = {
    dirty: { bg: '#fee2e2', color: '#dc2626', label: '🔴 Dirty' },
    drive_planned: { bg: '#fef9c3', color: '#ca8a04', label: '🟡 Drive Planned' },
    in_progress: { bg: '#ffedd5', color: '#d97706', label: '🟠 In Progress' },
    cleaned: { bg: '#dcfce7', color: '#16a34a', label: '✅ Cleaned' },
}

export default function ProfilePage() {
    const { user, signOut } = useAuth()
    const router = useRouter()
    const [profile, setProfile] = useState(null)
    const [spots, setSpots] = useState([])
    const [groups, setGroups] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user) return
        const fetchProfile = async () => {
            const [{ data: p }, { data: s }, { data: gm }] = await Promise.all([
                supabase.from('users').select('*').eq('id', user.id).single(),
                supabase.from('spots').select('*').eq('reported_by', user.id).order('created_at', { ascending: false }),
                supabase.from('group_members').select('*, groups(name, area_focus, drives_completed)').eq('user_id', user.id),
            ])
            setProfile(p)
            setSpots(s || [])
            setGroups(gm || [])
            setLoading(false)
        }
        fetchProfile()
    }, [user])

    const displayName = profile?.name || user?.email?.split('@')[0] || 'User'
    const drives = profile?.drives_joined || 0
    const title = getUserTitle(drives)

    return (
        <ProtectedRoute>
            <div style={{ minHeight: '100vh', background: T.surface, fontFamily: "'DM Sans', sans-serif", paddingBottom: '100px' }}>
                {/* Header */}
                <div style={{ background: T.accent, padding: '32px 24px', textAlign: 'center' }}>
                    <div style={{ width: '72px', height: '72px', background: '#fff', color: T.accent, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '28px', margin: '0 auto 12px' }}>
                        {displayName[0]?.toUpperCase()}
                    </div>
                    <div style={{ color: '#fff', fontSize: '20px', fontWeight: 800 }}>{displayName}</div>
                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '13px', marginTop: '4px' }}>{profile?.city || 'Siliguri'}</div>
                    <div style={{ display: 'inline-block', background: '#fff', color: T.accent, fontSize: '12px', padding: '4px 14px', borderRadius: '20px', fontWeight: 700, marginTop: '10px' }}>{title}</div>
                </div>

                <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '700px', margin: '0 auto' }}>
                    {/* Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {[
                            { label: 'Drives Joined', value: profile?.drives_joined || 0 },
                            { label: 'Spots Reported', value: profile?.spots_reported || 0 },
                            { label: 'XP Points', value: (profile?.drives_joined || 0) * 20 + (profile?.spots_reported || 0) * 5 },
                            { label: 'Groups Joined', value: groups.length },
                        ].map((s, i) => (
                            <div key={i} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                <div style={{ fontSize: '24px', fontWeight: 800, color: T.accent }}>{s.value}</div>
                                <div style={{ fontSize: '12px', color: T.muted, marginTop: '4px' }}>{s.label}</div>
                            </div>
                        ))}
                    </div>

                    {/* My Groups */}
                    <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ fontWeight: 700, color: T.text, marginBottom: '14px' }}>👥 My Groups</h3>
                        {groups.length === 0 ? (
                            <div style={{ textAlign: 'center', color: T.muted, padding: '20px 0' }}>
                                <p>Not in any groups yet.</p>
                                <Link href="/groups" style={{ color: T.accent, fontWeight: 600, fontSize: '14px' }}>Browse Groups →</Link>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {groups.map(gm => (
                                    <Link key={gm.group_id} href={`/groups/${gm.group_id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: T.surface, borderRadius: '8px' }}>
                                        <div>
                                            <div style={{ fontWeight: 600, color: T.text, fontSize: '14px' }}>{gm.groups?.name}</div>
                                            <div style={{ color: T.muted, fontSize: '12px' }}>{gm.groups?.area_focus}</div>
                                        </div>
                                        <span style={{ color: T.accent, fontSize: '13px' }}>→</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* My Spots */}
                    <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ fontWeight: 700, color: T.text, marginBottom: '14px' }}>📍 My Reported Spots</h3>
                        {spots.length === 0 ? (
                            <div style={{ textAlign: 'center', color: T.muted, padding: '20px 0' }}>
                                <p>No spots reported yet.</p>
                                <Link href="/report" style={{ color: T.accent, fontWeight: 600, fontSize: '14px' }}>Report a Spot →</Link>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {spots.map(spot => {
                                    const badge = STATUS_BADGE[spot.status] || STATUS_BADGE.dirty
                                    return (
                                        <Link key={spot.id} href={`/spots/${spot.id}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: T.surface, borderRadius: '8px' }}>
                                            <div>
                                                <div style={{ fontWeight: 600, color: T.text, fontSize: '14px' }}>{spot.area_name}</div>
                                                <div style={{ color: T.muted, fontSize: '12px' }}>{new Date(spot.created_at).toLocaleDateString()}</div>
                                            </div>
                                            <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{badge.label}</span>
                                        </Link>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Logout */}
                    <button onClick={() => { signOut(); router.push('/') }} style={{ background: '#fff', color: '#dc2626', border: '1px solid #dc2626', borderRadius: '10px', padding: '14px', fontWeight: 700, cursor: 'pointer', fontSize: '15px' }}>
                        Logout
                    </button>
                </div>
            </div>
        </ProtectedRoute>
    )
}
