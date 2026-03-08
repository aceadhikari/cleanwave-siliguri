'use client'

import { useState } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { useAuth } from '@/lib/AuthContext'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const T = { accent: '#16a34a', border: '#e0ede0', text: '#111827', muted: '#6b7280', accentLight: '#dcfce7', danger: '#dc2626' }

export default function ReportPage() {
    const { user } = useAuth()
    const router = useRouter()
    const [photo, setPhoto] = useState(null)
    const [preview, setPreview] = useState(null)
    const [areaName, setAreaName] = useState('')
    const [description, setDescription] = useState('')
    const [wasteType, setWasteType] = useState('')
    const [urgency, setUrgency] = useState('Medium')
    const [loading, setLoading] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [success, setSuccess] = useState(false)

    const wasteChips = ['Plastic', 'Garbage', 'Construction', 'Sewage', 'Industrial', 'Mixed']
    const urgencyChips = ['Low', 'Medium', 'Critical']

    const handlePhotoCapture = (e) => {
        const file = e.target.files[0]
        if (!file) return
        setPhoto(file)
        const reader = new FileReader()
        reader.onloadend = () => setPreview(reader.result)
        reader.readAsDataURL(file)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!photo || !areaName || !wasteType) {
            setErrorMsg('Please fill in Photo, Area Name, and Waste Type.')
            return
        }
        setLoading(true)
        setErrorMsg('')
        try {
            const fileExt = photo.name.split('.').pop()
            const fileName = `${Date.now()}-${user.id}.${fileExt}`
            const { error: upErr } = await supabase.storage.from('spot-photos').upload(fileName, photo)
            if (upErr) throw upErr
            const { data: pub } = supabase.storage.from('spot-photos').getPublicUrl(fileName)
            const { error: insErr } = await supabase.from('spots').insert({
                reported_by: user.id, photo_url: pub.publicUrl,
                area_name: areaName, description, waste_type: wasteType,
                urgency, status: 'dirty', latitude: 26.7271, longitude: 88.3953
            })
            if (insErr) throw insErr
            setSuccess(true)
            setTimeout(() => router.push('/'), 2000)
        } catch (err) {
            setErrorMsg(err.message)
        } finally {
            setLoading(false)
        }
    }

    const inp = { width: '100%', padding: '12px', background: '#fff', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '15px', color: T.text, outline: 'none' }

    return (
        <ProtectedRoute>
            <div style={{ minHeight: '100vh', background: '#f4f9f4', padding: '24px', paddingBottom: '100px' }}>
                <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                        <h1 style={{ fontSize: '24px', fontWeight: 800, color: T.text }}>📍 Report a Dirty Spot</h1>
                        <p style={{ color: T.muted, marginTop: '6px' }}>Help keep Siliguri clean</p>
                    </div>

                    {success && <div style={{ background: '#dcfce7', border: '1px solid #16a34a', color: T.accent, padding: '16px', borderRadius: '10px', textAlign: 'center', marginBottom: '20px', fontWeight: 600 }}>✅ Report submitted! Redirecting...</div>}
                    {errorMsg && <div style={{ background: '#fee2e2', border: '1px solid #dc2626', color: T.danger, padding: '14px', borderRadius: '10px', marginBottom: '20px' }}>{errorMsg}</div>}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                        {/* Photo */}
                        <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                            <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '12px' }}>📷 Live Photo *</label>
                            <div style={{ position: 'relative', width: '100%', aspectRatio: '16/9', border: '2px dashed #16a34a', borderRadius: '12px', background: '#f0fdf4', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                {preview ? <img src={preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="preview" /> : (
                                    <><div style={{ fontSize: '36px' }}>📷</div><div style={{ color: T.accent, fontWeight: 600, marginTop: '8px' }}>Tap to take photo</div></>
                                )}
                                <input type="file" accept="image/*" capture="environment" onChange={handlePhotoCapture} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} />
                            </div>
                        </div>

                        {/* Fields */}
                        <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            <div>
                                <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '8px' }}>📍 Area Name *</label>
                                <input type="text" value={areaName} onChange={e => setAreaName(e.target.value)} placeholder="e.g. Sevoke Road Market" required style={inp} />
                            </div>
                            <div>
                                <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '8px' }}>📝 Description</label>
                                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe what you see..." rows={3} maxLength={300} style={{ ...inp, resize: 'none' }} />
                                <div style={{ textAlign: 'right', fontSize: '11px', color: T.muted, marginTop: '4px' }}>{description.length}/300</div>
                            </div>
                        </div>

                        {/* Waste Type */}
                        <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                            <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '12px' }}>🗑️ Waste Type *</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                {wasteChips.map(chip => (
                                    <div key={chip} onClick={() => setWasteType(chip)} style={{ padding: '8px 16px', borderRadius: '20px', cursor: 'pointer', fontSize: '13px', fontWeight: 600, background: wasteType === chip ? T.accent : '#fff', color: wasteType === chip ? '#fff' : T.muted, border: `1px solid ${wasteType === chip ? T.accent : T.border}` }}>{chip}</div>
                                ))}
                            </div>
                        </div>

                        {/* Urgency */}
                        <div style={{ background: '#fff', border: `1px solid ${T.border}`, borderRadius: '12px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                            <label style={{ fontWeight: 600, color: T.text, display: 'block', marginBottom: '12px' }}>⚠️ Urgency</label>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                {urgencyChips.map(chip => (
                                    <div key={chip} onClick={() => setUrgency(chip)} style={{ flex: 1, textAlign: 'center', padding: '10px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, fontSize: '14px', background: urgency === chip ? T.accentLight : '#fff', color: urgency === chip ? T.accent : T.muted, border: `1px solid ${urgency === chip ? T.accent : T.border}` }}>{chip}</div>
                                ))}
                            </div>
                        </div>

                        <button type="submit" disabled={loading} style={{ background: T.accent, color: '#fff', fontWeight: 700, padding: '16px', borderRadius: '12px', border: 'none', fontSize: '16px', cursor: loading ? 'wait' : 'pointer', boxShadow: '0 4px 20px rgba(22,163,74,0.25)' }}>
                            {loading ? 'Submitting...' : 'Submit Report 🚀'}
                        </button>
                    </form>
                </div>
            </div>
        </ProtectedRoute>
    )
}
