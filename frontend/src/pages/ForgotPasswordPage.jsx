import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import Logo from '../components/Logo'
import AnimatedHeading from '../components/auth/AnimatedHeading'
import AuthDecorations from '../components/auth/AuthDecorations'
import ForgotPasswordIllustration from '../components/auth/ForgotPasswordIllustration'
import ForgotPasswordForm from '../components/auth/ForgotPasswordForm'
import EmailConfirmation from '../components/auth/EmailConfirmation'
import { useAuth } from '../context/AuthContext'

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth()
  const [submittedEmail, setSubmittedEmail] = useState('')
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleRequestReset = async (email) => {
    setSubmittedEmail(email)
    const response = await forgotPassword(email)
    if (response?.ok) {
      setIsSubmitted(true)
    }
    return response
  }

  const illustrationPanel = (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[32px] border-2 border-[#171717] bg-[#FDE047] p-8 shadow-[0_8px_0_#171717] xl:p-11">
      <AuthDecorations variant="yellow" />

      <div className="relative z-10">
        <Link to="/" className="inline-block rounded-xl">
          <Logo size="md" textClassName="text-xl font-extrabold text-[#171717]" />
        </Link>
        <div className="mt-8">
          <AnimatedHeading
            lines={['LOCKED OUT?', 'NO', 'PROBLEM.']}
            highlightWord="PROBLEM"
            highlightVariant="blue"
          />
        </div>
      </div>

      <div className="relative z-10 my-auto">
        <ForgotPasswordIllustration sent={isSubmitted} />
      </div>

      <p className="relative z-10 text-sm font-extrabold text-[#171717]">
        We&apos;ll help you get right back to your plans.
      </p>
    </div>
  )

  const mobileBanner = (
    <div className="flex flex-col items-center rounded-3xl border-2 border-[#171717] bg-[#FDE047] p-4 shadow-[0_4px_0_#171717]">
      <ForgotPasswordIllustration sent={isSubmitted} compact />
    </div>
  )

  return (
    <AuthLayout
      illustrationPanel={illustrationPanel}
      mobileBanner={mobileBanner}
      formPanel={
        <div>
          <div className="mb-6 lg:hidden">
            <Link to="/" className="inline-block">
              <Logo size="sm" textClassName="text-lg font-extrabold text-[#171717]" />
            </Link>
          </div>
          {isSubmitted ? (
            <EmailConfirmation
              email={submittedEmail}
              onResend={handleRequestReset}
            />
          ) : (
            <ForgotPasswordForm onSubmit={handleRequestReset} />
          )}
        </div>
      }
    />
  )
}
