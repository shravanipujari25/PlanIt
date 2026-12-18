import { UserRound, ShieldCheck, LogOut } from 'lucide-react'

const SIDEBAR_ITEMS = [
  { id: 'personal', label: 'Personal Information', icon: UserRound },
  { id: 'security', label: 'Security', icon: ShieldCheck },
]

export default function ProfileSidebar({
  activeSection,
  onSelectSection,
  onLogout,
}) {
  return (
    <aside aria-label="Account settings navigation" className="w-full lg:w-64 shrink-0">
      <div className="hidden rounded-3xl border-2 border-[#171717] bg-white p-3 shadow-[0_4px_0_#171717] lg:block">
        <nav className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB]/10 text-[#2563EB]'
                    : 'text-[#525252] hover:bg-[#F5F5F0] hover:text-[#171717]'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="my-3 border-t border-[#E5E7EB]" />

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer"
        >
          <LogOut className="h-4.5 w-4.5 shrink-0" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Mobile & Tablet Responsive Tabs */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#171717] bg-white p-2 lg:hidden">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeSection === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer sm:text-sm ${
                isActive
                  ? 'bg-[#2563EB]/10 text-[#2563EB]'
                  : 'text-[#525252] hover:bg-[#F5F5F0]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          )
        })}
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-600 transition-colors hover:bg-rose-50 cursor-pointer sm:text-sm"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  )
}
