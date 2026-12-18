import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import AuthLayout from '../layouts/AuthLayout'
import Logo from '../components/Logo'
import AuthDecorations from '../components/auth/AuthDecorations'
import LoginMascot from '../components/auth/LoginMascot'
import LoginForm from '../components/auth/LoginForm'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { showToast } = useToast()
  const [mascotState, setMascotState] = useState('wave')
  const [validFields, setValidFields] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      setMascotState((prev) => (prev === 'wave' ? 'idle' : prev))
    }, 2400)
    return () => clearTimeout(timer)
  }, [])

  const handleLoginSubmit = async (credentials) => {
    const res = await login(credentials)
    if (res?.ok) {
      showToast({ title: 'Welcome back to PlanIt!', type: 'success' })
      const from = location.state?.from?.pathname || '/dashboard'
      setTimeout(() => navigate(from, { replace: true }), 350)
    }
    return res
  }

  const illustrationPanel = (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[32px] border-2 border-[#171717] bg-[#FDE047] p-8 shadow-[0_8px_0_#171717] xl:p-11">
      <AuthDecorations variant="yellow" />

      {/* Top Logo & Oversized Poster Typography */}
      <div className="relative z-10">
        <Link to="/" className="inline-block rounded-xl">
          <Logo size="md" textClassName="text-xl font-extrabold text-[#171717]" />
        </Link>

        <h2 className="mt-7 text-4xl leading-[1.02] font-black tracking-tight text-[#171717] uppercase sm:text-5xl xl:text-[56px]">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="block"
          >
            READY.
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
            className="block"
          >
            SET.
          </motion.span>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.16 }}
            className="mt-1 block"
          >
            GET THINGS{' '}
            <span className="relative inline-block">
              <span className="relative z-10 px-2 text-white">DONE.</span>
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                style={{ originX: 0 }}
                className="absolute inset-0 -rotate-2 rounded-xl border-3 border-[#171717] bg-[#2563EB] shadow-[0_5px_0_#171717]"
              />
            </span>
          </motion.span>
        </h2>
      </div>

      {/* Large Pencil-Riding Character Poster Illustration */}
      <div className="relative z-10 my-auto">
        <LoginMascot state={mascotState} validFields={validFields} />
      </div>

      <p className="relative z-10 text-sm font-extrabold text-[#171717]">
        Every day is a fresh start.
      </p>
    </div>
  )

  const mobileBanner = (
    <div className="flex flex-col items-center rounded-3xl border-2 border-[#171717] bg-[#FDE047] p-4 shadow-[0_4px_0_#171717]">
      <LoginMascot state={mascotState} validFields={validFields} compact />
    </div>
  )

  return (
    <AuthLayout
      reverse={false}
      illustrationPanel={illustrationPanel}
      mobileBanner={mobileBanner}
      formPanel={
        <div>
          <div className="mb-6 lg:hidden">
            <Link to="/" className="inline-block">
              <Logo size="sm" textClassName="text-lg font-extrabold text-[#171717]" />
            </Link>
          </div>
          <LoginForm
            onSubmit={handleLoginSubmit}
            onMascotStateChange={setMascotState}
            onValidFieldsChange={setValidFields}
          />
        </div>
      }
    />
  )
}
