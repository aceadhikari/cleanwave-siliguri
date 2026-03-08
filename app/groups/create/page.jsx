'use client'

import { useState } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { useAuth } from '@/lib/AuthContext'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', surface: '#f4f9f4' }
const AREAS = ['Siliguri', 'Jalpaiguri', 'Darjeeling', 'Matigara', 'Naxalbari', 'Bagdogra', 'Siliguri Municipal', 'Mahananda Bank', 'Sevoke Road', 'Hill Cart Road']

export default function CreateGroupPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [name, setName] = useState('')
    const [areaFocus, setAreaFocus] = useState('Siliguri')
    const [description, setDescription] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const { data: group, error: gErr } = await supabase.from('groups').insert({ name, area_focus: areaFocus, description, created_by: user.id, drives_completed: 0, member_count: 1 }).select().single()
            if (gErr) throw gErr
            await supabase.from('group_members').insert({ group_id: group.id, user_id: user.id, role: 'admin' })
            router.push('/groups')
        } catch (err) { setError(err.message) }
        finally { setLoading(false) }
    }

    const inp = { width: '100%', padding: '12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', color: T.text, outline: 'none' }

    return (
        <ProtectedRoute>
            <div style={{ minHeight: '100vh', background: T.surface, padding: '24px', paddingBottom: '100px' }}>
                <div style={{ maxWidth: '540px', margin: '0 auto' }}>
                    <Link href="/groups" style={{ color: T.muted, fontSize: '14px', display: 'block', marginBottom: '16px' }}>← Back to Groups</Link>
                    <h1 style={{ fontSize: '22px', fontWeight: 800, color: T.text, marginBottom: '4px' }}>Create a Group</h1>
                    <p style={{ color: T.muted, fontSize: '14px', marginBottom: '28px' }}>Start a new cleanup team</p>

                    {error && <div style={{ background: '#fee2e2', color: '#dc2626', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>{error}</div>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '8px' }}>Group Name *</label>
                            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Siliguri Green Warriors" required style={inp} />

                            <label style={{ fontWeight: 600, color: T.text, display: 'block', margin: '16px 0 8px' }}>Area Focus *</label>
                            <select value={areaFocus} onChange={e => setAreaFocus(e.target.value)} style={{ ...inp, WebkitAppearance: 'none' }}>
                                {AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                            </select>

                            <label style={{ fontWeight: 600, color: T.text, display: 'block', margin: '16px 0 8px' }}>Description</label>
                            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} placeholder="What's your group about?" style={{ ...inp, resize: 'none' }} />
                        </div>

                        <button type="submit" disabled={loading} style={{ background: T.accent, color: '#fff', border: 'none', borderRadius: '10px', padding: '14px', fontWeight: 700, fontSize: '15px', cursor: loading ? 'wait' : 'pointer' }}>
                            {loading ? 'Creating...' : 'Create Group 🌱'}
                        </button>
                    </form>
                </div>
            </div>
        </ProtectedRoute>
    )
}
