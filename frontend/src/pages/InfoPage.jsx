import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Logo from '../components/Logo'

const PAGE_CONTENT = {
  contact: {
    title: 'Contact PlanIt',
    body: 'Have questions or feedback about PlanIt? Reach out anytime at hello@planit.app and we will get back to you.',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'PlanIt is built for personal productivity. Your tasks, notes, and schedules belong strictly to you and are never sold or shared.',
  },
  terms: {
    title: 'Terms of Service',
    body: 'By using PlanIt, you agree to use the application responsibly for personal task management and productivity.',
  },
}

export default function InfoPage({ type = 'privacy' }) {
  const content = PAGE_CONTENT[type] || PAGE_CONTENT.privacy

  return (
    <div className="bg-dots-subtle flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/">
            <Logo size="md" textClassName="text-xl font-bold" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525252] transition-colors hover:text-[#171717]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-[#171717]">{content.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#525252]">
          {content.body}
        </p>
      </div>
    </div>
  )
}
