'use client'
import { motion } from 'framer-motion'

export default function LoadingScreen() {
    return (
        <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            style={{
                position: 'fixed', inset: 0, background: 'white',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', zIndex: 9999
            }}
        >
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{
                    width: 48, height: 48, borderRadius: '50%',
                    border: '4px solid #dcfce7', borderTopColor: '#16a34a', marginBottom: 16
                }}
            />
            <div style={{ color: '#16a34a', fontWeight: 700, fontSize: 18 }}>🌊 CleanWave</div>
            <div style={{ color: '#6b7280', fontSize: 13, marginTop: 6 }}>Loading...</div>
        </motion.div>
    )
}
