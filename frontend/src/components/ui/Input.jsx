import { cn } from '../../utils/cn'

function Input({ label, id, hint, error, className, ...props }) {
  const message = error || hint

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      <input
        id={id}
        className={cn('control', error && 'control-error', className)}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-message` : undefined}
        {...props}
      />
      {message && (
        <p
          id={`${id}-message`}
          className={cn('text-xs', error ? 'text-red-600' : 'text-slate-500')}
        >
          {message}
        </p>
      )}
    </div>
  )
}

export default Input
