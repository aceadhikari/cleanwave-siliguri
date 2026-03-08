'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4' }

function getUserTitle(drives) {
    if (drives >= 100) return 'Siliguri Hero 🌍'
    if (drives >= 60) return 'Green Guardian 🦁'
    if (drives >= 30) return 'Eco Warrior 🔥'
    if (drives >= 15) return 'Active Cleaner ⚡'
    if (drives >= 5) return 'Volunteer 🌿'
    return 'Newcomer 🌱'
}

function getGroupTitle(drives) {
    if (drives >= 100) return 'Legends of Siliguri 🌊'
    if (drives >= 50) return 'Elite Force 🏆'
    if (drives >= 25) return 'Dedicated Crew 🏅'
    if (drives >= 10) return 'Active Team 💪'
    return 'New Squad 🤝'
}

const DEMO_USERS = [
    { id: '1', name: 'Arjun Sharma', drives_joined: 24, spots_reported: 12, xp: 480 },
    { id: '2', name: 'Priya Das', drives_joined: 18, spots_reported: 9, xp: 360 },
    { id: '3', name: 'Ravi Ghosh', drives_joined: 12, spots_reported: 5, xp: 240 },
    { id: '4', name: 'Meena Roy', drives_joined: 7, spots_reported: 3, xp: 140 },
]

const DEMO_TEAMS = [
    { id: '1', name: 'Siliguri Green Warriors', area_focus: 'Siliguri', drives_completed: 18, member_count: 12 },
    { id: '2', name: 'Mahananda Saviours', area_focus: 'Mahananda Bank', drives_completed: 8, member_count: 7 },
]

const RANK_EMOJI = { 1: '🥇', 2: '🥈', 3: '🥉' }

export default function LeaderboardPage() {
    const [tab, setTab] = useState('individuals')
    const [users, setUsers] = useState([])
    const [teams, setTeams] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [{ data: u }, { data: g }] = await Promise.all([
                    supabase.from('users').select('*').order('drives_joined', { ascending: false }).limit(20),
                    supabase.from('groups').select('*').order('drives_completed', { ascending: false }).limit(20),
                ])
                setUsers(u?.length ? u : DEMO_USERS)
                setTeams(g?.length ? g : DEMO_TEAMS)
            } catch {
                setUsers(DEMO_USERS)
                setTeams(DEMO_TEAMS)
            } finally { setLoading(false) }
        }
        fetchData()
    }, [])

    return (
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'DM Sans', sans-serif", paddingBottom: '80px' }}>
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px' }}>
                <Link href="/" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '6px' }}>← Back</Link>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, margin: 0 }}>🏆 Leaderboard</h1>
                <p style={{ color: T.muted, fontSize: '14px', marginTop: '4px' }}>Champions of a cleaner Siliguri</p>
            </div>

            <div style={{ display: 'flex', borderBottom: `1px solid ${T.border}` }}>
                {[['individuals', '👤 Individuals'], ['teams', '👥 Teams']].map(([val, label]) => (
                    <div key={val} onClick={() => setTab(val)} style={{ flex: 1, textAlign: 'center', padding: '14px', cursor: 'pointer', fontWeight: tab === val ? 700 : 500, color: tab === val ? T.accent : T.muted, borderBottom: tab === val ? `2px solid ${T.accent}` : 'none' }}>{label}</div>
                ))}
            </div>

            <div style={{ padding: '24px', maxWidth: '700px', margin: '0 auto' }}>
                {loading ? <div style={{ textAlign: 'center', color: T.muted, padding: '40px' }}>Loading...</div> : (

                    tab === 'individuals' ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {users.map((u, i) => (
                                <div key={u.id} style={{ background: i < 3 ? T.accentLight : '#fff', border: `1px solid ${i < 3 ? T.accent : T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                    <div style={{ fontSize: i < 3 ? '24px' : '16px', fontWeight: 700, color: T.muted, minWidth: '28px', textAlign: 'center' }}>{RANK_EMOJI[i + 1] || `#${i + 1}`}</div>
                                    <div style={{ width: '40px', height: '40px', background: T.accent, color: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '16px', flexShrink: 0 }}>{u.name?.[0]?.toUpperCase()}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, color: T.text, fontSize: '15px' }}>{u.name}</div>
                                        <div style={{ display: 'inline-block', background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600, marginTop: '3px' }}>{getUserTitle(u.drives_joined || 0)}</div>
                                    </div>
                                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                        <div style={{ fontWeight: 700, color: T.accent, fontSize: '17px' }}>{u.drives_joined || 0}</div>
                                        <div style={{ fontSize: '11px', color: T.muted }}>drives</div>
                                        <div style={{ fontSize: '11px', color: T.muted }}>📍 {u.spots_reported || 0} spots</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {teams.map((team, i) => (
                                <Link href={`/groups/${team.id}`} key={team.id} style={{ background: i < 3 ? T.accentLight : '#fff', border: `1px solid ${i < 3 ? T.accent : T.border}`, borderRadius: '12px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                                    <div style={{ fontSize: i < 3 ? '24px' : '16px', fontWeight: 700, color: T.muted, minWidth: '28px', textAlign: 'center' }}>{RANK_EMOJI[i + 1] || `#${i + 1}`}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 700, color: T.text, fontSize: '15px' }}>{team.name}</div>
                                        <div style={{ display: 'flex', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                                            <span style={{ background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{team.area_focus}</span>
                                            <span style={{ background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, fontSize: '10px', padding: '2px 8px', borderRadius: '20px', fontWeight: 600 }}>{getGroupTitle(team.drives_completed || 0)}</span>
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                        <div style={{ fontWeight: 700, color: T.accent, fontSize: '17px' }}>{team.drives_completed || 0}</div>
                                        <div style={{ fontSize: '11px', color: T.muted }}>drives</div>
                                        <div style={{ fontSize: '11px', color: T.muted }}>👥 {team.member_count || 0}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    )
}
