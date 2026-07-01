// frontend/src/components/PageTransition.jsx
import React from 'react'
import { motion } from 'framer-motion'

/**
 * PageTransition wrapper component for smooth route changes.
 * Uses custom cubic-bezier ease for a premium, snappy feel.
 */
export default function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  )
}
