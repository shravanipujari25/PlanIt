import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import Logo from '../components/Logo'
import AnimatedHeading from '../components/auth/AnimatedHeading'
import AuthDecorations from '../components/auth/AuthDecorations'
import ForgotPasswordIllustration from '../components/auth/ForgotPasswordIllustration'
import ResetPasswordForm from '../components/auth/ResetPasswordForm'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { resetPassword } = useAuth()
  const { showToast } = useToast()
  const token = searchParams.get('token') || ''

  const handleResetPassword = async (payload) => {
    const res = await resetPassword(payload)
    if (res?.ok) {
      showToast({
        title: 'Password updated! Please sign in with your new passphrase.',
        type: 'success',
      })
      navigate('/signin', { replace: true })
    }
    return res
  }

  const illustrationPanel = (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[32px] border-2 border-[#171717] bg-[#2563EB] p-8 text-white shadow-[0_8px_0_#171717] xl:p-11">
      <AuthDecorations variant="blue" />

      <div className="relative z-10">
        <AnimatedHeading
          lines={['PICK A', 'FRESH', 'KEY.']}
          highlightWord="FRESH"
          highlightVariant="yellow"
          className="text-white"
        />
      </div>

      <div className="relative z-10 my-auto">
        <ForgotPasswordIllustration />
      </div>

      <p className="relative z-10 text-sm font-extrabold text-[#FDE047]">
        Keep your PlanIt workspace safe and sound.
      </p>
    </div>
  )

  return (
    <AuthLayout
      illustrationPanel={illustrationPanel}
      formPanel={
        <div>
          <div className="mb-6">
            <Link to="/" className="inline-block rounded-xl">
              <Logo size="md" textClassName="text-xl font-extrabold text-[#171717]" />
            </Link>
          </div>
          <ResetPasswordForm token={token} onSubmit={handleResetPassword} />
        </div>
      }
    />
  )
}
