'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7' }

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const router = useRouter()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setErrorMsg('')
        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) throw error
                router.push('/')
            } else {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: { data: { name: fullName }, emailRedirectTo: undefined }
                })
                if (error) throw error
                if (data?.user) {
                    await supabase.from('users').insert({ id: data.user.id, name: fullName, city: 'Siliguri' })
                    router.push('/')
                }
            }
        } catch (err) {
            setErrorMsg(err.message)
        } finally {
            setLoading(false)
        }
    }

    const inp = {
        width: '100%', padding: '12px', background: '#fff', border: '1px solid #d1d5db',
        borderRadius: '8px', fontSize: '15px', color: T.text, marginBottom: '14px', outline: 'none'
    }

    return (
        <div style={{ minHeight: '100vh', background: '#f4f9f4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
            <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '20px', padding: '36px', width: '100%', maxWidth: '400px', boxShadow: '0 4px 24px rgba(0,0,0,0.07)' }}>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                    <Link href="/" style={{ color: T.accent, fontWeight: 800, fontSize: '24px' }}>🌊 CleanWave</Link>
                    <p style={{ color: T.muted, fontSize: '14px', marginTop: '6px' }}>Clean Siliguri, together.</p>
                </div>

                <div style={{ display: 'flex', marginBottom: '24px', borderBottom: `1px solid ${T.border}` }}>
                    {['Login', 'Sign Up'].map((tab, i) => {
                        const active = isLogin ? i === 0 : i === 1
                        return (
                            <div key={tab} onClick={() => { setIsLogin(i === 0); setErrorMsg('') }}
                                style={{ flex: 1, textAlign: 'center', paddingBottom: '12px', cursor: 'pointer', fontWeight: active ? 700 : 500, color: active ? T.accent : T.muted, borderBottom: active ? `2px solid ${T.accent}` : 'none' }}>
                                {tab}
                            </div>
                        )
                    })}
                </div>

                <form onSubmit={handleSubmit}>
                    {!isLogin && <input type="text" placeholder="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} required style={inp} />}
                    <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} required style={inp} />
                    <input type="password" placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} required style={inp} />
                    <button disabled={loading} style={{ width: '100%', background: T.accent, color: '#fff', fontWeight: 700, padding: '14px', borderRadius: '10px', fontSize: '15px', border: 'none', cursor: loading ? 'wait' : 'pointer', marginTop: '4px' }}>
                        {loading ? 'Please wait...' : isLogin ? 'Login' : 'Create Account'}
                    </button>
                </form>

                {errorMsg && <div style={{ color: '#dc2626', marginTop: '16px', fontSize: '13px', textAlign: 'center', background: '#fee2e2', padding: '10px', borderRadius: '8px' }}>{errorMsg}</div>}
            </div>
        </div>
    )
}
