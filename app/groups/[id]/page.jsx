'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4' }

function getGroupTitle(drives) {
    if (drives >= 100) return 'Legends of Siliguri 🌊'
    if (drives >= 50) return 'Elite Force 🏆'
    if (drives >= 25) return 'Dedicated Crew 🏅'
    if (drives >= 10) return 'Active Team 💪'
    return 'New Squad 🤝'
}

export default function GroupDetailPage({ params }) {
    const { id } = params
    const { user } = useAuth()
    const router = useRouter()
    const [group, setGroup] = useState(null)
    const [members, setMembers] = useState([])
    const [isMember, setIsMember] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchGroup = async () => {
            try {
                const { data: g } = await supabase.from('groups').select('*').eq('id', id).single()
                setGroup(g)
                const { data: mems } = await supabase.from('group_members').select('*, users(name, city)').eq('group_id', id)
                setMembers(mems || [])
                if (user) setIsMember(mems?.some(m => m.user_id === user.id))
            } catch { }
            finally { setLoading(false) }
        }
        fetchGroup()
    }, [id, user])

    const handleJoinLeave = async () => {
        if (!user) { router.push('/auth'); return }
        if (isMember) {
            await supabase.from('group_members').delete().eq('group_id', id).eq('user_id', user.id)
            setIsMember(false)
            setMembers(prev => prev.filter(m => m.user_id !== user.id))
        } else {
            await supabase.from('group_members').insert({ group_id: id, user_id: user.id, role: 'member' })
            setIsMember(true)
        }
    }

    if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted }}>Loading...</div>
    if (!group) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.muted }}>Group not found.</div>

    return (
        <div style={{ minHeight: '100vh', background: T.surface, fontFamily: "'DM Sans', sans-serif", paddingBottom: '80px' }}>
            <div style={{ background: '#fff', borderBottom: `1px solid ${T.border}`, padding: '20px 24px' }}>
                <Link href="/groups" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '8px' }}>← Back to Groups</Link>
                <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, marginBottom: '4px' }}>{group.name}</h1>
                <span style={{ background: T.accentLight, color: T.accent, fontSize: '12px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{group.area_focus}</span>
                <p style={{ color: T.muted, fontSize: '14px', marginTop: '10px', lineHeight: 1.6 }}>{group.description}</p>
                <div style={{ display: 'inline-block', background: T.accentLight, color: T.accent, fontSize: '12px', padding: '4px 12px', borderRadius: '20px', fontWeight: 700, marginTop: '8px' }}>{getGroupTitle(group.drives_completed || 0)}</div>
            </div>

            <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '700px', margin: '0 auto' }}>
                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    {[{ label: 'Members', value: group.member_count || members.length }, { label: 'Drives Done', value: group.drives_completed || 0 }].map((s, i) => (
                        <div key={i} style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ fontSize: '28px', fontWeight: 800, color: T.accent }}>{s.value}</div>
                            <div style={{ fontSize: '13px', color: T.muted, marginTop: '4px' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Join/Leave */}
                <button onClick={handleJoinLeave} style={{ background: isMember ? '#fff' : T.accent, color: isMember ? '#dc2626' : '#fff', border: isMember ? '1px solid #dc2626' : 'none', borderRadius: '10px', padding: '14px', fontWeight: 700, cursor: 'pointer', fontSize: '15px' }}>
                    {isMember ? 'Leave Group' : 'Join Group'}
                </button>

                {/* Members */}
                <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <h3 style={{ fontWeight: 700, color: T.text, marginBottom: '16px' }}>Members ({members.length})</h3>
                    {members.length === 0 ? <p style={{ color: T.muted }}>No members yet.</p> : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            {members.map(m => (
                                <div key={m.user_id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ width: '36px', height: '36px', background: T.accentLight, color: T.accent, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                                        {m.users?.name?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600, color: T.text, fontSize: '14px' }}>{m.users?.name || 'Unknown'}</div>
                                        <div style={{ color: T.muted, fontSize: '12px' }}>{m.role === 'admin' ? '⭐ Admin' : 'Member'}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
