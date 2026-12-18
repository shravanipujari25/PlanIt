import { motion } from 'motion/react'

export default function AnimatedHeading({
  lines = [],
  highlightWord = '',
  highlightVariant = 'blue', // 'blue' | 'yellow'
  className = '',
}) {
  const highlightClasses =
    highlightVariant === 'yellow'
      ? 'bg-[#FDE047] text-[#171717]'
      : 'bg-[#2563EB] text-white'

  let wordIndex = 0

  return (
    <h2
      className={`text-4xl leading-[1.02] font-black tracking-tight uppercase sm:text-5xl xl:text-6xl ${className}`}
    >
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.split(' ').map((word) => {
            const idx = wordIndex++
            const clean = word.replace(/[^A-Za-z]/g, '')
            const isHighlighted =
              highlightWord &&
              clean.toUpperCase() === highlightWord.toUpperCase()

            return (
              <motion.span
                key={`${lineIdx}-${idx}-${word}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: idx * 0.06 }}
                className={`mr-2.5 inline-block ${
                  isHighlighted
                    ? `-rotate-2 rounded-2xl border-3 border-[#171717] px-3.5 py-0.5 shadow-[0_5px_0_#171717] ${highlightClasses}`
                    : ''
                }`}
              >
                {word}
              </motion.span>
            )
          })}
        </span>
      ))}
    </h2>
  )
}
