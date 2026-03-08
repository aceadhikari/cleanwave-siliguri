'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4', danger: '#dc2626' }

function getGroupTitle(drives) {
    if (drives >= 100) return 'Legends of Siliguri 🌊'
    if (drives >= 50) return 'Elite Force 🏆'
    if (drives >= 25) return 'Dedicated Crew 🏅'
    if (drives >= 10) return 'Active Team 💪'
    return 'New Squad 🤝'
}

const DEMO_GROUPS = [
    { id: '1', name: 'Siliguri Green Warriors', area_focus: 'Siliguri', description: 'A passionate team cleaning the streets of Siliguri one drive at a time.', member_count: 12, drives_completed: 8 },
    { id: '2', name: 'Mahananda Saviours', area_focus: 'Mahananda Bank', description: 'Focused on cleaning the Mahananda river banks and surrounding areas.', member_count: 7, drives_completed: 3 },
]

export default function GroupsPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [groups, setGroups] = useState([])
    const [search, setSearch] = useState('')
    const [loading, setLoading] = useState(true)
    const [joinedIds, setJoinedIds] = useState([])

    useEffect(() => {
        const fetchGroups = async () => {
            try {
                const { data } = await supabase.from('groups').select('*').order('drives_completed', { ascending: false })
                setGroups(data?.length ? data : DEMO_GROUPS)
                if (user) {
                    const { data: mem } = await supabase.from('group_members').select('group_id').eq('user_id', user.id)
                    setJoinedIds(mem?.map(m => m.group_id) || [])
                }
            } catch { setGroups(DEMO_GROUPS) }
            finally { setLoading(false) }
        }
        fetchGroups()
    }, [user])

    const handleJoin = async (groupId) => {
        if (!user) { router.push('/auth'); return }
        if (joinedIds.includes(groupId)) return
        await supabase.from('group_members').insert({ group_id: groupId, user_id: user.id })
        setJoinedIds(prev => [...prev, groupId])
    }

    const filtered = groups.filter(g => g.name?.toLowerCase().includes(search.toLowerCase()) || g.area_focus?.toLowerCase().includes(search.toLowerCase()))

    return (
        <div style={{ minHeight: '100vh', background: '#fff', fontFamily: "'DM Sans', sans-serif" }}>
            {/* Header */}
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <Link href="/" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '6px' }}>← Back</Link>
                    <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, margin: 0 }}>👥 Cleanup Groups</h1>
                    <p style={{ color: T.muted, fontSize: '14px', marginTop: '4px' }}>Join a team or start your own</p>
                </div>
                <button onClick={() => user ? router.push('/groups/create') : router.push('/auth')}
                    style={{ background: T.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '10px 18px', fontWeight: 600, fontSize: '14px', cursor: 'pointer', marginTop: '28px', flexShrink: 0 }}>
                    ＋ Create Group
                </button>
            </div>

            {/* Search */}
            <div style={{ padding: '16px 24px', background: T.surface, borderBottom: `1px solid ${T.border}` }}>
                <input
                    type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search groups by name or area..."
                    style={{ width: '100%', padding: '12px', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '8px', fontSize: '15px', color: T.text, outline: 'none' }}
                />
            </div>

            {/* Groups Grid */}
            <div style={{ padding: '24px' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', color: T.muted, padding: '40px' }}>Loading groups...</div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 24px', color: T.muted }}>
                        <div style={{ fontSize: '40px', marginBottom: '16px' }}>🌱</div>
                        <p style={{ fontSize: '16px' }}>No groups yet. Be the first!</p>
                        <button onClick={() => user ? router.push('/groups/create') : router.push('/auth')}
                            style={{ background: T.accent, color: '#fff', border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: 600, cursor: 'pointer', marginTop: '16px' }}>
                            Create First Group
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                        {filtered.map(group => {
                            const joined = joinedIds.includes(group.id)
                            const title = getGroupTitle(group.drives_completed || 0)
                            return (
                                <div key={group.id} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                                    <Link href={`/groups/${group.id}`}>
                                        <div style={{ fontWeight: 700, fontSize: '17px', color: T.text, marginBottom: '6px' }}>{group.name}</div>
                                    </Link>
                                    <span style={{ background: T.accentLight, color: T.accent, fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{group.area_focus}</span>
                                    <p style={{ color: T.muted, fontSize: '13px', lineHeight: 1.6, margin: '12px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{group.description}</p>
                                    <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: T.muted, marginBottom: '12px' }}>
                                        <span>👥 {group.member_count || 0} members</span>
                                        <span>🏃 {group.drives_completed || 0} drives</span>
                                    </div>
                                    <div style={{ display: 'inline-block', background: T.accentLight, color: T.accent, fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600, marginBottom: '14px' }}>{title}</div>
                                    <button onClick={() => handleJoin(group.id)} style={{ width: '100%', background: joined ? T.surface : T.accent, color: joined ? T.muted : '#fff', border: `1px solid ${joined ? T.border : T.accent}`, borderRadius: '8px', padding: '10px', fontWeight: 600, cursor: joined ? 'default' : 'pointer' }}>
                                        {joined ? 'Joined ✓' : 'Join Group'}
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
