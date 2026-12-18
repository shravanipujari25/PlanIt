import { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import Logo from '../components/Logo'
import AnimatedHeading from '../components/auth/AnimatedHeading'
import AuthDecorations from '../components/auth/AuthDecorations'
import SignupMascot from '../components/auth/SignupMascot'
import SignupProgress from '../components/auth/SignupProgress'
import RegisterForm from '../components/auth/RegisterForm'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useAuth()
  const { showToast } = useToast()
  const [validity, setValidity] = useState({
    nameValid: false,
    emailValid: false,
    passwordValid: false,
  })
  const [celebrating, setCelebrating] = useState(false)

  const handleValidityChange = useCallback((next) => {
    setValidity(next)
  }, [])

  const completedSteps = [
    validity.nameValid,
    validity.emailValid,
    validity.passwordValid,
  ].filter(Boolean).length

  const handleRegisterSubmit = async (payload) => {
    const res = await register(payload)
    if (res?.ok) {
      showToast({
        title: 'Account created! Please sign in to continue.',
        type: 'success',
      })
      setTimeout(() => navigate('/signin', { replace: true }), 800)
    }
    return res
  }

  const illustrationPanel = (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[32px] border-2 border-[#171717] bg-[#2563EB] p-8 text-white shadow-[0_8px_0_#171717] xl:p-11">
      <AuthDecorations variant="blue" />

      <div className="relative z-10">
        <AnimatedHeading
          lines={['BIG THINGS', 'START', 'SMALL.']}
          highlightWord="SMALL"
          highlightVariant="yellow"
          className="text-white"
        />
      </div>

      <div className="relative z-10 my-auto space-y-5">
        <SignupMascot
          completedSteps={completedSteps}
          celebrating={celebrating}
        />
        <SignupProgress validity={validity} />
      </div>

      <p className="relative z-10 text-sm font-extrabold text-[#FDE047]">
        One task. One step. One little win.
      </p>
    </div>
  )

  const mobileBanner = (
    <div className="flex flex-col items-center rounded-3xl border-2 border-[#171717] bg-[#2563EB] p-4 shadow-[0_4px_0_#171717]">
      <SignupMascot
        completedSteps={completedSteps}
        celebrating={celebrating}
        compact
      />
    </div>
  )

  return (
    <AuthLayout
      reverse
      illustrationPanel={illustrationPanel}
      mobileBanner={mobileBanner}
      formPanel={
        <div>
          <div className="mb-6">
            <Link to="/" className="inline-block rounded-xl">
              <Logo size="md" textClassName="text-xl font-extrabold text-[#171717]" />
            </Link>
          </div>
          <RegisterForm
            onSubmit={handleRegisterSubmit}
            onValidityChange={handleValidityChange}
            onSuccess={() => setCelebrating(true)}
          />
        </div>
      }
    />
  )
}
