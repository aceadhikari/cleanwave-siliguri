'use client'
import { motion } from 'framer-motion'
import { useState } from 'react'

export default function Card3D({ children, style }) {
    const [rotateX, setRotateX] = useState(0)
    const [rotateY, setRotateY] = useState(0)
    const [shadow, setShadow] = useState('0 4px 20px rgba(0,0,0,0.08)')

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const x = e.clientX - rect.left
        const y = e.clientY - rect.top
        const centerX = rect.width / 2
        const centerY = rect.height / 2
        const rotX = (y - centerY) / 10
        const rotY = (centerX - x) / 10
        setRotateX(rotX)
        setRotateY(rotY)
        setShadow(`${-rotY}px ${rotX}px 30px rgba(22,163,74,0.15)`)
    }

    const handleMouseLeave = () => {
        setRotateX(0)
        setRotateY(0)
        setShadow('0 4px 20px rgba(0,0,0,0.08)')
    }

    return (
        <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{ rotateX, rotateY }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            style={{
                transformStyle: 'preserve-3d',
                boxShadow: shadow,
                borderRadius: '16px',
                background: 'white',
                border: '1px solid #e0ede0',
                cursor: 'pointer',
                ...style
            }}
        >
            {children}
        </motion.div>
    )
}
