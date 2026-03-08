'use client'

import dynamic from 'next/dynamic'

const Map = dynamic(() => import('./Map'), {
    ssr: false,
    loading: () => (
        <div style={{
            width: '100%',
            height: '100%',
            background: '#111811',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#4cff72',
            fontSize: '14px'
        }}>
            🗺️ Loading map...
        </div>
    )
})

export default function MapWrapper(props) {
    return <Map {...props} />
}
