export default function PageHeader({ title, description, children }) {
  return (
    <header className="animate-fade-in-up">
      <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl space-y-2 sm:space-y-3">
          <h1 className="page-title-accent text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl lg:text-[2rem] lg:leading-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>
          )}
        </div>
        {children && (
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            {children}
          </div>
        )}
      </div>
    </header>
  )
}
