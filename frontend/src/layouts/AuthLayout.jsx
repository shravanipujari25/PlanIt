import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'

export default function AuthLayout({
  illustrationPanel,
  mobileBanner = null,
  formPanel,
  reverse = false,
}) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#F7F7F2] p-3 text-[#171717] sm:p-5">
      <div
        className={`mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1380px] flex-col gap-5 lg:flex-row ${
          reverse ? 'lg:flex-row-reverse' : ''
        }`}
      >
        {/* Creative Illustration Panel (Desktop / Tablet) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="hidden lg:flex lg:w-1/2"
        >
          {illustrationPanel}
        </motion.div>

        {/* Form Panel */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex w-full flex-col justify-between rounded-[32px] border-2 border-[#171717] bg-white px-6 py-7 shadow-[0_8px_0_#171717] sm:px-10 sm:py-9 lg:w-1/2 lg:px-14"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="group inline-flex items-center gap-2 rounded-full border-2 border-[#171717] bg-[#F7F7F2] px-3.5 py-1.5 text-xs font-extrabold text-[#171717] transition hover:bg-[#FDE047]"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to Home</span>
            </Link>
          </div>

          {/* Mobile Compact Illustration */}
          {mobileBanner && <div className="mt-5 lg:hidden">{mobileBanner}</div>}

          {/* Centered Form Content */}
          <div className="mx-auto my-auto w-full max-w-[400px] py-6">
            {formPanel}
          </div>

          <div className="text-center text-xs font-semibold text-[#737373] lg:text-left">
            &copy; {new Date().getFullYear()} PlanIt
          </div>
        </motion.div>
      </div>
    </div>
  )
}
