import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import Logo from '../components/Logo'
import Button from '../components/Button'

export default function AuthPage({ mode = 'signin' }) {
  const isSignUp = mode === 'signup'
  const [submitted, setSubmitted] = useState(false)
  const [email, setEmail] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="bg-dots-subtle flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.1)]">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-block">
            <Logo size="md" textClassName="text-xl font-bold" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525252] transition-colors hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>
        </div>

        {submitted ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFA] p-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#1677EF]/10 text-[#1677EF]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="text-lg font-bold text-[#171717]">
              {isSignUp ? 'Account preview ready' : 'Welcome back preview'}
            </h1>
            <p className="mt-2 text-sm text-[#525252]">
              This is a frontend preview for{' '}
              <span className="font-semibold text-[#171717]">
                {email || 'your account'}
              </span>
              . Backend authentication will be connected in the next phase.
            </p>
            <div className="mt-5">
              <Button to="/" variant="primary" size="sm">
                Return to Landing Page
              </Button>
            </div>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight text-[#171717]">
              {isSignUp ? 'Create your PlanIt account' : 'Sign in to PlanIt'}
            </h1>
            <p className="mt-1.5 text-sm text-[#525252]">
              {isSignUp
                ? 'Start organizing your tasks and building better focus habits.'
                : 'Welcome back! Enter your details to continue planning.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {isSignUp && (
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold text-[#171717]"
                  >
                    Full Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#171717] outline-none transition focus:border-[#1677EF] focus:bg-white"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold text-[#171717]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#171717] outline-none transition focus:border-[#1677EF] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-[#171717]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#E5E7EB] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#171717] outline-none transition focus:border-[#1677EF] focus:bg-white"
                />
              </div>

              <Button type="submit" variant="primary" size="md" className="w-full">
                {isSignUp ? 'Get Started Free' : 'Sign In'}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs text-[#525252]">
              {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
              <Link
                to={isSignUp ? '/signin' : '/signup'}
                className="font-semibold text-[#1677EF] hover:underline"
              >
                {isSignUp ? 'Sign In' : 'Get Started'}
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  )
}
