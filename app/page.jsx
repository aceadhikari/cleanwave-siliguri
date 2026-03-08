'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '@/lib/AuthContext'
import Link from 'next/link'
import AnimatedCounter from '@/components/AnimatedCounter'
import RevealOnScroll from '@/components/RevealOnScroll'
import Card3D from '@/components/Card3D'
import Hero3D from '@/components/Hero3D'

const T = {
    accent: '#16a34a', accentLight: '#dcfce7', border: '#e0ede0',
    text: '#111827', muted: '#6b7280', surface: '#f4f9f4', danger: '#dc2626',
}

const NAV_LINKS = ['Home', 'Map', 'Groups', 'Drives', 'Leaderboard']
const NAV_HREFS = { Home: '/', Map: '/map', Groups: '/groups', Drives: '/drives', Leaderboard: '/leaderboard' }

const DEMO_SPOTS = [
    { id: 1, area_name: 'Sevoke Road Market Area', waste_type: 'Plastic', status: 'dirty' },
    { id: 2, area_name: 'Mahananda River Bank', waste_type: 'Mixed', status: 'drive_planned' },
    { id: 3, area_name: 'Hill Cart Road Junction', waste_type: 'Construction', status: 'cleaned' },
]

const STATUS_BADGE = {
    dirty: { bg: '#fee2e2', color: '#dc2626', label: '🔴 Dirty' },
    drive_planned: { bg: '#fef9c3', color: '#ca8a04', label: '🟡 Drive Planned' },
    in_progress: { bg: '#ffedd5', color: '#d97706', label: '🟠 In Progress' },
    cleaned: { bg: '#dcfce7', color: '#16a34a', label: '✅ Cleaned' },
}

export default function Home() {
    const { user, signOut } = useAuth()
    const [stats, setStats] = useState({ spotsReported: 0, spotsCleaned: 0, volunteers: 0, drivesDone: 0 })
    const [recentSpots, setRecentSpots] = useState([])
    const [isMobile, setIsMobile] = useState(false)
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onResize = () => setIsMobile(window.innerWidth < 768)
        const onScroll = () => setScrolled(window.scrollY > 20)
        onResize()
        window.addEventListener('resize', onResize)
        window.addEventListener('scroll', onScroll)

        const fetchData = async () => {
            try {
                const [{ count: sc }, { count: cc }, { count: uc }, { count: dc }] = await Promise.all([
                    supabase.from('spots').select('*', { count: 'exact', head: true }),
                    supabase.from('spots').select('*', { count: 'exact', head: true }).eq('status', 'cleaned'),
                    supabase.from('users').select('*', { count: 'exact', head: true }),
                    supabase.from('drives').select('*', { count: 'exact', head: true }),
                ])
                setStats({ spotsReported: sc || 0, spotsCleaned: cc || 0, volunteers: uc || 0, drivesDone: dc || 0 })
                const { data } = await supabase.from('spots').select('*').order('created_at', { ascending: false }).limit(3)
                setRecentSpots(data?.length ? data : DEMO_SPOTS)
            } catch { setRecentSpots(DEMO_SPOTS) }
        }
        fetchData()
        return () => {
            window.removeEventListener('resize', onResize)
            window.removeEventListener('scroll', onScroll)
        }
    }, [])

    return (
        <div style={{ background: '#fff', minHeight: '100vh', fontFamily: "'DM Sans', sans-serif" }}>

            {/* ── NAVBAR ── */}
            <motion.nav
                animate={{
                    backgroundColor: scrolled ? '#ffffff' : 'rgba(255,255,255,0)',
                    boxShadow: scrolled ? '0 2px 20px rgba(0,0,0,0.08)' : 'none',
                }}
                transition={{ duration: 0.3 }}
                style={{
                    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
                    borderBottom: scrolled ? `1px solid ${T.border}` : 'none',
                    height: '60px', padding: '0 24px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}
            >
                <Link href="/" style={{ color: T.accent, fontWeight: 800, fontSize: '20px' }}>🌊 CleanWave</Link>

                {!isMobile && (
                    <div style={{ display: 'flex', gap: '24px' }}>
                        {NAV_LINKS.map(l => (
                            <Link key={l} href={NAV_HREFS[l]} style={{ color: '#374151', fontSize: '14px', fontWeight: 500 }}>{l}</Link>
                        ))}
                    </div>
                )}

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    {!user ? (
                        <>
                            {!isMobile && (
                                <motion.a href="/auth" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                    style={{ background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, borderRadius: '8px', padding: '8px 18px', fontWeight: 600, fontSize: '14px' }}>
                                    Login
                                </motion.a>
                            )}
                            <motion.a href="/auth" whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                style={{ background: T.accent, color: '#fff', borderRadius: '8px', padding: '8px 18px', fontWeight: 600, fontSize: '14px' }}>
                                Report Spot
                            </motion.a>
                        </>
                    ) : (
                        <>
                            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: T.accentLight, color: T.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '15px', border: `1px solid ${T.border}` }}>
                                {user.email?.[0]?.toUpperCase()}
                            </div>
                            <motion.a href="/report" whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                                style={{ background: T.accent, color: '#fff', borderRadius: '8px', padding: '8px 18px', fontWeight: 600, fontSize: '14px' }}>
                                Report Spot
                            </motion.a>
                            <motion.button onClick={signOut} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                                style={{ background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, borderRadius: '8px', padding: '8px 18px', fontWeight: 600, fontSize: '14px', cursor: 'pointer' }}>
                                Logout
                            </motion.button>
                        </>
                    )}
                </div>
            </motion.nav>

            {/* ── HERO ── */}
            <section style={{
                padding: isMobile ? '100px 24px 60px' : '120px 48px 80px',
                background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 60%)',
                position: 'relative', overflow: 'hidden',
                display: 'flex', alignItems: 'center',
                minHeight: isMobile ? 'auto' : '100vh',
            }}>
                {/* background blobs */}
                {[
                    { size: 300, top: '-80px', left: '-80px', delay: 0 },
                    { size: 200, top: '50%', right: '-60px', delay: 1.5 },
                    { size: 160, bottom: '10%', left: '30%', delay: 3 },
                ].map((blob, i) => (
                    <motion.div key={i}
                        animate={{ y: [0, -20, 0] }}
                        transition={{ duration: 6 + i, repeat: Infinity, delay: blob.delay, ease: 'easeInOut' }}
                        style={{
                            position: 'absolute', width: blob.size, height: blob.size,
                            borderRadius: '50%', background: '#bbf7d0', filter: 'blur(70px)',
                            opacity: 0.3, top: blob.top, left: blob.left, right: blob.right, bottom: blob.bottom,
                            pointerEvents: 'none'
                        }}
                    />
                ))}

                <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: '48px', position: 'relative', zIndex: 1 }}>

                    {/* Left col */}
                    <motion.div initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                        style={{ flex: 1 }}>
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
                            style={{ display: 'inline-block', background: '#fff', border: `1px solid ${T.border}`, borderRadius: '20px', padding: '4px 14px', fontSize: '13px', color: T.accent, fontWeight: 600, marginBottom: '24px' }}>
                            📍 Siliguri & Nearby Areas
                        </motion.div>
                        <h1 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 800, color: T.text, lineHeight: 1.15, marginBottom: '20px' }}>
                            Keep Siliguri<br />
                            <span style={{ color: T.accent }}>Clean</span>
                        </h1>
                        <p style={{ color: T.muted, fontSize: '18px', lineHeight: 1.7, marginBottom: '36px', maxWidth: '480px' }}>
                            Report dirty spots. Join cleanup drives. Earn honours. Together we clean our city.
                        </p>
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }}
                            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
                            <motion.a href={user ? '/report' : '/auth'} whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                                style={{ background: T.accent, color: '#fff', borderRadius: '10px', padding: '14px 28px', fontWeight: 700, fontSize: '16px', boxShadow: '0 4px 20px rgba(22,163,74,0.3)' }}>
                                📍 Report a Spot
                            </motion.a>
                            <motion.a href="/drives" whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.97 }}
                                style={{ background: '#fff', color: T.accent, border: `2px solid ${T.accent}`, borderRadius: '10px', padding: '14px 28px', fontWeight: 700, fontSize: '16px' }}>
                                🏃 Browse Drives
                            </motion.a>
                        </motion.div>
                        <p style={{ color: T.muted, fontSize: '13px' }}>✅ Free to join · 📍 Siliguri focused · 🏆 Earn honours</p>
                    </motion.div>

                    {/* Right col — Hero3D */}
                    <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                        style={{ flex: '0 0 auto', width: isMobile ? '100%' : '420px', height: isMobile ? '340px' : '420px' }}>
                        <Hero3D />
                    </motion.div>
                </div>
            </section>

            {/* ── STATS ── */}
            <RevealOnScroll direction="up" delay={0}>
                <section style={{ background: '#fff', borderTop: `1px solid ${T.border}`, borderBottom: `1px solid ${T.border}`, padding: '56px 24px' }}>
                    <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4,1fr)', maxWidth: '900px', margin: '0 auto' }}>
                        {[
                            { label: 'Spots Reported', value: stats.spotsReported },
                            { label: 'Spots Cleaned', value: stats.spotsCleaned },
                            { label: 'Volunteers', value: stats.volunteers },
                            { label: 'Drives Done', value: stats.drivesDone },
                        ].map((s, i) => (
                            <motion.div key={i} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300 }}
                                style={{ textAlign: 'center', padding: '28px 16px', background: T.surface, borderRadius: '14px', border: `1px solid ${T.border}` }}>
                                <div style={{ fontSize: '38px', fontWeight: 800, color: T.accent }}>
                                    <AnimatedCounter target={s.value} />
                                </div>
                                <div style={{ fontSize: '13px', color: T.muted, marginTop: '6px' }}>{s.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </section>
            </RevealOnScroll>

            {/* ── HOW IT WORKS ── */}
            <section style={{ background: T.surface, padding: '80px 24px', textAlign: 'center' }}>
                <RevealOnScroll direction="up">
                    <h2 style={{ fontSize: '28px', fontWeight: 800, color: T.text, marginBottom: '8px' }}>How CleanWave Works</h2>
                    <p style={{ color: T.muted, marginBottom: '48px' }}>Simple steps. Real impact.</p>
                </RevealOnScroll>
                <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4,1fr)', maxWidth: '1100px', margin: '0 auto' }}>
                    {[
                        { n: '01', emoji: '📷', title: 'Report', desc: 'Spot a dirty area and snap a live photo with GPS.' },
                        { n: '02', emoji: '👥', title: 'Group Up', desc: 'Join an existing team or create your own.' },
                        { n: '03', emoji: '🏃', title: 'Drive', desc: 'Show up, scan QR code, clean together.' },
                        { n: '04', emoji: '🏆', title: 'Earn', desc: 'Get titles and honour badges for your efforts.' },
                    ].map((item, i) => (
                        <RevealOnScroll key={i} direction="up" delay={i * 0.1}>
                            <Card3D style={{ padding: '28px 20px', height: '100%' }}>
                                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: T.accentLight, color: T.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', margin: '0 auto 16px' }}>{item.n}</div>
                                <div style={{ fontSize: '32px', marginBottom: '12px' }}>{item.emoji}</div>
                                <h3 style={{ fontSize: '16px', fontWeight: 700, color: T.text, marginBottom: '8px' }}>{item.title}</h3>
                                <p style={{ fontSize: '13px', color: T.muted, lineHeight: 1.6 }}>{item.desc}</p>
                            </Card3D>
                        </RevealOnScroll>
                    ))}
                </div>
            </section>

            {/* ── RECENT SPOTS ── */}
            <section style={{ background: '#fff', padding: '80px 24px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
                    <RevealOnScroll direction="up">
                        <h2 style={{ fontSize: '24px', fontWeight: 800, color: T.text, marginBottom: '8px' }}>Recently Reported in Siliguri</h2>
                        <p style={{ color: T.muted, fontSize: '14px', marginBottom: '40px' }}>Latest dirty spots that need attention</p>
                    </RevealOnScroll>
                    <div style={{ display: 'grid', gap: '20px', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)' }}>
                        {recentSpots.map((spot, i) => {
                            const badge = STATUS_BADGE[spot.status] || STATUS_BADGE.dirty
                            const icons = { dirty: '🗑️', drive_planned: '🏃', in_progress: '🔄', cleaned: '✅' }
                            return (
                                <RevealOnScroll key={spot.id || i} direction="up" delay={i * 0.12}>
                                    <Card3D style={{ overflow: 'hidden' }}>
                                        <div style={{ height: '140px', background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', borderRadius: '16px 16px 0 0' }}>
                                            {icons[spot.status] || '🗑️'}
                                        </div>
                                        <div style={{ padding: '16px' }}>
                                            <div style={{ fontWeight: 700, color: T.text, fontSize: '15px', marginBottom: '10px' }}>{spot.area_name}</div>
                                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                                                <span style={{ background: T.accentLight, color: T.accent, fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{spot.waste_type}</span>
                                                <span style={{ background: badge.bg, color: badge.color, fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: 600 }}>{badge.label}</span>
                                            </div>
                                            <Link href={`/spots/${spot.id}`} style={{ color: T.accent, fontSize: '13px', fontWeight: 600 }}>View Details →</Link>
                                        </div>
                                    </Card3D>
                                </RevealOnScroll>
                            )
                        })}
                    </div>
                    <div style={{ textAlign: 'center', marginTop: '32px' }}>
                        <motion.a href="/spots" whileHover={{ scale: 1.03, y: -1 }} whileTap={{ scale: 0.97 }}
                            style={{ display: 'inline-block', background: '#fff', color: T.accent, border: `1px solid ${T.accent}`, borderRadius: '8px', padding: '12px 28px', fontWeight: 600, fontSize: '14px' }}>
                            See All Spots →
                        </motion.a>
                    </div>
                </div>
            </section>

            {/* ── CTA ── */}
            <RevealOnScroll direction="up">
                <section style={{ background: '#f0fdf4', padding: '80px 24px', textAlign: 'center' }}>
                    <h2 style={{ fontSize: 'clamp(24px,5vw,40px)', fontWeight: 800, color: T.text, marginBottom: '12px' }}>Ready to make a difference?</h2>
                    <p style={{ color: T.muted, fontSize: '16px', marginBottom: '32px' }}>No fees. No complexity. Just action.</p>
                    <motion.a href={user ? '/report' : '/auth'} whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.97 }}
                        style={{ display: 'inline-block', background: T.accent, color: '#fff', borderRadius: '10px', padding: '16px 36px', fontWeight: 700, fontSize: '16px', boxShadow: '0 4px 24px rgba(22,163,74,0.3)' }}>
                        Join CleanWave Free 🌱
                    </motion.a>
                </section>
            </RevealOnScroll>

            {/* ── FOOTER ── */}
            <footer style={{ background: '#f9fafb', borderTop: `1px solid ${T.border}`, padding: '48px 24px' }}>
                <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'center' : 'flex-start', gap: '28px', textAlign: isMobile ? 'center' : 'left' }}>
                    <div>
                        <div style={{ color: T.accent, fontWeight: 800, fontSize: '18px' }}>🌊 CleanWave</div>
                        <div style={{ color: T.muted, fontSize: '13px', marginTop: '4px' }}>Siliguri, West Bengal</div>
                        <div style={{ color: T.muted, fontSize: '12px', marginTop: '4px' }}>Made with 💚 for Siliguri</div>
                    </div>
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        {NAV_LINKS.map(l => (
                            <Link key={l} href={NAV_HREFS[l]} style={{ color: T.muted, fontSize: '14px', fontWeight: 500 }}>{l}</Link>
                        ))}
                    </div>
                    <div style={{ color: T.muted, fontSize: '12px' }}>© 2025 CleanWave Siliguri</div>
                </div>
            </footer>
        </div>
    )
}
