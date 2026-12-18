import ProfileHeader from '../components/profile/ProfileHeader'
import ProfileSidebar from '../components/profile/ProfileSidebar'

export default function ProfileLayout({
  user,
  activeSection,
  onSelectSection,
  onLogout,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717] transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <ProfileHeader
        user={user}
        onSelectSection={onSelectSection}
        onLogout={onLogout}
      />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          <ProfileSidebar
            activeSection={activeSection}
            onSelectSection={onSelectSection}
            onLogout={onLogout}
          />

          <section className="min-w-0 flex-1">{children}</section>
        </div>
      </main>
    </div>
  )
}
