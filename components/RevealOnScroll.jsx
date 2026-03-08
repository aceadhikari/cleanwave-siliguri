'use client'
import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'

export default function RevealOnScroll({ children, delay = 0, direction = 'up' }) {
    const ref = useRef(null)
    const isInView = useInView(ref, { once: true, margin: '-50px' })

    const variants = {
        up: { hidden: { y: 40, opacity: 0 }, visible: { y: 0, opacity: 1 } },
        left: { hidden: { x: -40, opacity: 0 }, visible: { x: 0, opacity: 1 } },
        right: { hidden: { x: 40, opacity: 0 }, visible: { x: 0, opacity: 1 } },
    }

    return (
        <motion.div
            ref={ref}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
            variants={variants[direction]}
            transition={{ duration: 0.5, delay, ease: 'easeOut' }}
        >
            {children}
        </motion.div>
    )
}
