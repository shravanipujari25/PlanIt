import Button from './Button'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#E5E7EB] bg-[#FAFAFA]/70 px-6 py-10 text-center dark:border-slate-800 dark:bg-slate-900/50">
      {Icon && (
        <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white text-[#1677EF] shadow-xs dark:border-slate-700 dark:bg-slate-800">
          <Icon className="h-5.5 w-5.5" />
        </div>
      )}
      <h3 className="text-sm font-bold text-[#171717] dark:text-slate-100">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#737373] dark:text-slate-400">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-4">
          <Button type="button" variant="primary" onClick={onAction} className="px-4 py-2 text-xs">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  )
}
