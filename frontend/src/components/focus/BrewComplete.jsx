import { motion } from 'motion/react'
import { ArrowRight } from 'lucide-react'

export default function BrewComplete({
  totalMinutes,
  onStartBreak,
  onFinishSession,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-5 text-center"
    >
      <div>
        <h2 className="font-editorial-serif text-4xl font-normal text-[#14265C] sm:text-5xl">
          Ready <span className="italic text-[#2142C5]">to sip</span>
        </h2>
        <p className="mt-2 text-xs font-medium text-[#2142C5]/80 sm:text-sm">
          {totalMinutes} minutes of quiet focus. Beautifully brewed.
        </p>
      </div>

      <div className="mx-auto flex max-w-xs flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onStartBreak}
          className="flex w-full items-center justify-between rounded-full bg-[#2142C5] px-6 py-3.5 text-xs font-semibold text-white transition hover:bg-[#14265C] cursor-pointer"
        >
          <span>Take a refill break</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onFinishSession}
          className="rounded-full px-5 py-2 text-xs font-bold text-[#2142C5] hover:bg-[#E9EDFA] cursor-pointer"
        >
          Finish session
        </button>
      </div>
    </motion.div>
  )
}
