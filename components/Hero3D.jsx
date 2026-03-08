'use client'
import { useEffect, useRef } from 'react'

export default function Hero3D() {
    const containerRef = useRef(null)

    useEffect(() => {
        const container = containerRef.current
        if (!container) return
        let animFrame
        let angle = 0
        const animate = () => {
            angle += 0.3
            const spheres = container.querySelectorAll('.orbit-dot')
            spheres.forEach((dot, i) => {
                const speed = 1 + i * 0.3
                const radius = 80 + i * 20
                const a = (angle * speed + i * 60) * (Math.PI / 180)
                const x = Math.cos(a) * radius
                const y = Math.sin(a) * radius * 0.4
                const z = Math.sin(a) * radius
                const scale = (z + radius) / (radius * 2)
                dot.style.transform = `translate(${x}px, ${y}px) scale(${0.4 + scale * 0.6})`
                dot.style.opacity = 0.3 + scale * 0.7
                dot.style.zIndex = Math.floor(scale * 10)
            })
            animFrame = requestAnimationFrame(animate)
        }
        animate()
        return () => cancelAnimationFrame(animFrame)
    }, [])

    return (
        <div style={{
            width: '100%', height: '100%', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            position: 'relative', minHeight: '320px'
        }}>
            {/* Main globe */}
            <div style={{
                width: '220px', height: '220px', borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #4ade80, #16a34a, #166534)',
                boxShadow: '0 0 60px rgba(22,163,74,0.4), inset -20px -20px 40px rgba(0,0,0,0.2)',
                position: 'relative',
                animation: 'globeSpin 8s linear infinite'
            }}>
                {/* Grid lines */}
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(255,255,255,0.08) 28px, rgba(255,255,255,0.08) 29px)', overflow: 'hidden' }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'repeating-linear-gradient(90deg, transparent, transparent 28px, rgba(255,255,255,0.08) 28px, rgba(255,255,255,0.08) 29px)', overflow: 'hidden' }} />
                {/* Shine */}
                <div style={{ position: 'absolute', top: '15%', left: '20%', width: '35%', height: '25%', borderRadius: '50%', background: 'rgba(255,255,255,0.25)', filter: 'blur(8px)' }} />
                {/* Location pins */}
                {[{ top: '30%', left: '45%' }, { top: '55%', left: '30%' }, { top: '40%', left: '65%' }, { top: '65%', left: '55%' }].map((pos, i) => (
                    <div key={i} style={{ position: 'absolute', top: pos.top, left: pos.left, animation: `pinPulse 2s ease-in-out ${i * 0.5}s infinite` }}>
                        <div style={{ width: '10px', height: '10px', borderRadius: '50% 50% 50% 0', background: '#ffffff', transform: 'rotate(-45deg)', boxShadow: '0 0 6px rgba(255,255,255,0.8)' }} />
                    </div>
                ))}
            </div>

            {/* Orbiting dots */}
            <div ref={containerRef} style={{ position: 'absolute', width: '220px', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {[...Array(8)].map((_, i) => (
                    <div key={i} className="orbit-dot" style={{
                        position: 'absolute',
                        width: `${8 + i * 2}px`, height: `${8 + i * 2}px`,
                        borderRadius: '50%',
                        background: i % 2 === 0 ? '#16a34a' : '#4ade80',
                        boxShadow: `0 0 ${6 + i * 2}px rgba(22,163,74,0.6)`,
                        transition: 'opacity 0.1s'
                    }} />
                ))}
            </div>

            {/* Outer rings */}
            <div style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', border: '1px solid rgba(22,163,74,0.2)', animation: 'ringRotate 12s linear infinite' }} />
            <div style={{ position: 'absolute', width: '360px', height: '360px', borderRadius: '50%', border: '1px dashed rgba(22,163,74,0.1)', animation: 'ringRotate 20s linear infinite reverse' }} />

            {/* Floating badges */}
            {[
                { text: '📍 Spot Reported!', top: '8%', right: '0%', delay: '0s' },
                { text: '✅ Area Cleaned!', bottom: '15%', left: '0%', delay: '1s' },
                { text: '🏆 Badge Earned!', top: '45%', right: '-5%', delay: '2s' },
            ].map((badge, i) => (
                <div key={i} style={{
                    position: 'absolute', top: badge.top, bottom: badge.bottom, left: badge.left, right: badge.right,
                    background: 'white', border: '1px solid #e0ede0', borderRadius: '20px',
                    padding: '6px 12px', fontSize: '11px', fontWeight: '600', color: '#16a34a',
                    whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    animation: `floatBadge 3s ease-in-out ${badge.delay} infinite`
                }}>
                    {badge.text}
                </div>
            ))}

            <style>{`
        @keyframes globeSpin {
          from { box-shadow: 0 0 60px rgba(22,163,74,0.4), inset -20px -20px 40px rgba(0,0,0,0.2); }
          50%  { box-shadow: 0 0 80px rgba(22,163,74,0.6), inset -20px -20px 40px rgba(0,0,0,0.2); }
          to   { box-shadow: 0 0 60px rgba(22,163,74,0.4), inset -20px -20px 40px rgba(0,0,0,0.2); }
        }
        @keyframes pinPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.7; }
        }
        @keyframes ringRotate {
          from { transform: rotate(0deg) rotateX(75deg); }
          to   { transform: rotate(360deg) rotateX(75deg); }
        }
        @keyframes floatBadge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
      `}</style>
        </div>
    )
}
