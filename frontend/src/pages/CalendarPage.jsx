import AppLayout from '../layouts/AppLayout'
import DiaryCalendar from '../components/calendar/DiaryCalendar'

export default function CalendarPage() {
  return (
    <AppLayout>
      {({ openCreateTask, openEditTask, openTaskDetails }) => (
        <DiaryCalendar
          onCreateTask={openCreateTask}
          onEditTask={openEditTask}
          onOpenDetails={openTaskDetails}
        />
      )}
    </AppLayout>
  )
}
