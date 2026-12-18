import { useState, useMemo, useRef, useEffect } from 'react'
import { Pencil, Check, X } from 'lucide-react'

export default function FocusTaskSelector({
  tasks,
  selectedTaskId,
  sessionTitle,
  onSelectTask,
  onChangeTitle,
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const wrapperRef = useRef(null)

  const pendingTasks = useMemo(
    () => tasks.filter((t) => !t.archived && !t.projectId && !t.completed),
    [tasks]
  )

  const filteredTasks = useMemo(() => {
    const q = sessionTitle.trim().toLowerCase()
    if (!q || selectedTaskId) return pendingTasks.slice(0, 6)
    return pendingTasks
      .filter((t) => t.title.toLowerCase().includes(q))
      .slice(0, 6)
  }, [pendingTasks, sessionTitle, selectedTaskId])

  useEffect(() => {
    const handleOutside = (e) => {
      if (!wrapperRef.current?.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  return (
    <div ref={wrapperRef} className="relative">
      <label
        htmlFor="focus-order-for"
        className="block text-[10px] font-bold tracking-[0.2em] text-[#2142C5]/75 uppercase"
      >
        Order for
      </label>

      <div className="mt-2 flex items-center gap-2 rounded-2xl border border-[#C7D2FE] bg-[#E9EDFA] px-4 py-3 focus-within:border-[#2142C5]">
        <input
          id="focus-order-for"
          type="text"
          value={sessionTitle}
          onFocus={() => setDropdownOpen(true)}
          onChange={(e) => {
            onSelectTask(null)
            onChangeTitle(e.target.value)
            setDropdownOpen(true)
          }}
          placeholder="Search a task or name your focus brew..."
          className="w-full bg-transparent text-sm font-medium text-[#14265C] placeholder:text-[#2142C5]/45 focus:outline-none"
        />

        {sessionTitle && (
          <button
            type="button"
            onClick={() => {
              onSelectTask(null)
              onChangeTitle('')
            }}
            aria-label="Clear focus order"
            className="text-[#2142C5]/60 hover:text-[#2142C5] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <Pencil className="h-4 w-4 shrink-0 text-[#2142C5]/70" />
      </div>

      {dropdownOpen && filteredTasks.length > 0 && (
        <div className="absolute right-0 left-0 z-30 mt-1.5 max-h-52 overflow-y-auto rounded-2xl border border-[#C7D2FE] bg-white p-1.5 shadow-lg">
          <p className="px-2.5 py-1 text-[10px] font-bold tracking-wider text-[#2142C5]/60 uppercase">
            Link a PlanIt task (optional)
          </p>
          {filteredTasks.map((task) => {
            const active = selectedTaskId === task.id
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => {
                  onSelectTask(task.id)
                  onChangeTitle(task.title)
                  setDropdownOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#E9EDFA] text-[#2142C5]'
                    : 'text-[#14265C] hover:bg-[#E9EDFA]/50'
                }`}
              >
                <span className="truncate pr-2">{task.title}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#2142C5]" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
