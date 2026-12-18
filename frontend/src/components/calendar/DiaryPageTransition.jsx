import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

export default function DiaryPageTransition({ pageKey, children }) {
  const prefersReduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pageKey}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, rotateY: -6, x: 10 }
        }
        animate={
          prefersReduced
            ? { opacity: 1 }
            : { opacity: 1, rotateY: 0, x: 0 }
        }
        exit={
          prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, rotateY: 6, x: -10 }
        }
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left center' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
