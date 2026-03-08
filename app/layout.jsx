'use client'

import './globals.css'
import BottomNav from '@/components/BottomNav'
import LoadingScreen from '@/components/LoadingScreen'
import { AuthProvider, useAuth } from '@/lib/AuthContext'

function AppShell({ children }) {
    const { loading } = useAuth()
    if (loading) return <LoadingScreen />
    return (
        <>
            {children}
            <BottomNav />
        </>
    )
}

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <head>
                <title>CleanWave Siliguri</title>
                <meta name="description" content="Community waste management platform for Siliguri" />
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
            </head>
            <body>
                <AuthProvider>
                    <AppShell>{children}</AppShell>
                </AuthProvider>
            </body>
        </html>
    )
}
