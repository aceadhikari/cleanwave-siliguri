'use client'

import { useEffect, useRef } from 'react'

export default function Map({ spots = [], center = [26.7271, 88.3953], zoom = 13 }) {
    const mapRef = useRef(null)
    const mapInstanceRef = useRef(null)

    useEffect(() => {
        if (typeof window === 'undefined') return
        if (mapInstanceRef.current) return

        const L = require('leaflet')
        require('leaflet/dist/leaflet.css')

        delete L.Icon.Default.prototype._getIconUrl
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        })

        const map = L.map(mapRef.current).setView(center, zoom)

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map)

        const colors = {
            dirty: '#ff4444',
            drive_planned: '#ffaa00',
            in_progress: '#ff6600',
            cleaned: '#4cff72'
        }

        spots.forEach(spot => {
            const color = colors[spot.status] || '#ff4444'
            const circle = L.circleMarker([spot.latitude, spot.longitude], {
                radius: 10,
                fillColor: color,
                color: '#000',
                weight: 1,
                opacity: 1,
                fillOpacity: 0.9
            }).addTo(map)

            circle.bindPopup(`
        <div style="font-family:sans-serif;min-width:160px">
          <strong>${spot.area_name}</strong><br/>
          <span style="color:${color};font-size:12px">
            ● ${spot.status.replace('_', ' ').toUpperCase()}
          </span><br/>
          <small>${spot.waste_type || 'General waste'}</small>
        </div>
      `)
        })

        mapInstanceRef.current = map

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove()
                mapInstanceRef.current = null
            }
        }
    }, [center, spots, zoom])

    return (
        <div
            ref={mapRef}
            style={{ width: '100%', height: '100%', borderRadius: '12px' }}
        />
    )
}
