import { useMemo, useState } from 'react'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts'
import { getCategoryMeta } from '../../config/gardenAssets'

export default function CategoryDistribution({
  personalTasks,
  workspaces,
  focusSessions,
}) {
  const [mode, setMode] = useState('tasks') // 'tasks' | 'focus'

  const hasFocusByTask = useMemo(() => {
    const taskIds = new Set(personalTasks.map((t) => t.id))
    return focusSessions.some((s) => s.taskId && taskIds.has(s.taskId))
  }, [personalTasks, focusSessions])

  const data = useMemo(() => {
    const completed = personalTasks.filter((t) => t.completed)
    const buckets = new Map()

    for (const ws of workspaces) {
      buckets.set(ws.name, { name: ws.name, tasks: 0, focus: 0 })
    }
    if (!buckets.has('Other')) {
      buckets.set('Other', { name: 'Other', tasks: 0, focus: 0 })
    }

    for (const t of completed) {
      const ws = workspaces.find((w) => w.id === t.workspaceId)
      const key = ws ? ws.name : 'Other'
      const cur = buckets.get(key) || { name: key, tasks: 0, focus: 0 }
      cur.tasks += 1
      buckets.set(key, cur)
    }

    if (hasFocusByTask) {
      for (const s of focusSessions) {
        const task = personalTasks.find((t) => t.id === s.taskId)
        if (!task) continue
        const ws = workspaces.find((w) => w.id === task.workspaceId)
        const key = ws ? ws.name : 'Other'
        const cur = buckets.get(key) || { name: key, tasks: 0, focus: 0 }
        cur.focus += s.durationMinutes || 0
        buckets.set(key, cur)
      }
    }

    return Array.from(buckets.values())
      .map((item) => {
        const meta = getCategoryMeta(item.name)
        return {
          ...item,
          value: mode === 'focus' ? item.focus : item.tasks,
          color: meta.color,
          plant: meta.plant,
        }
      })
      .filter((x) => x.value > 0)
  }, [personalTasks, workspaces, focusSessions, hasFocusByTask, mode])

  const total = data.reduce((s, d) => s + d.value, 0)

  return (
    <div className="rounded-3xl border-2 border-[#171717] bg-white p-5 shadow-[0_4px_0_#171717]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-black tracking-wider text-[#2563EB] uppercase">
            Where your energy grows
          </span>
          <h3 className="text-lg font-black text-[#171717]">
            Category Garden Mix
          </h3>
        </div>

        {hasFocusByTask && (
          <div className="flex rounded-xl border-2 border-[#171717] bg-[#F5F5F0] p-0.5 text-[11px] font-extrabold">
            <button
              type="button"
              onClick={() => setMode('tasks')}
              className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                mode === 'tasks' ? 'bg-white text-[#171717]' : 'text-[#737373]'
              }`}
            >
              Tasks
            </button>
            <button
              type="button"
              onClick={() => setMode('focus')}
              className={`rounded-lg px-2.5 py-1 cursor-pointer ${
                mode === 'focus' ? 'bg-white text-[#171717]' : 'text-[#737373]'
              }`}
            >
              Focus Mins
            </button>
          </div>
        )}
      </div>

      {data.length === 0 ? (
        <p className="py-10 text-center text-xs font-semibold text-[#737373]">
          Complete personal tasks across your workspaces to see your botanical mix.
        </p>
      ) : (
        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={4}
                  stroke="#171717"
                  strokeWidth={2}
                >
                  {data.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '2px solid #171717',
                    fontSize: '12px',
                    fontWeight: 700,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-2">
            {data.map((item) => {
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0
              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-[#FFFEF5] px-3 py-2 text-xs font-bold"
                >
                  <div className="flex items-center gap-2">
                    <span
                      style={{ backgroundColor: item.color }}
                      className="h-3 w-3 rounded-full border border-[#171717]"
                    />
                    <span className="text-[#171717]">{item.name}</span>
                    <span className="text-[10px] text-[#737373]">
                      ({item.plant})
                    </span>
                  </div>
                  <span className="font-black text-[#171717]">
                    {item.value} {mode === 'focus' ? 'm' : ''} ({pct}%)
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
