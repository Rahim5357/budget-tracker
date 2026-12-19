import { useId, type ReactNode } from 'react'

interface FieldProps {
  label: string
  /**
   * Renders the control, given the id the label points to and the label's own id
   * (for controls such as Select whose popup also needs naming).
   */
  children: (id: string, labelId: string) => ReactNode
  className?: string
}

/** A label stacked above a form control. */
export function Field({ label, children, className }: FieldProps) {
  const id = useId()
  const labelId = `${id}-label`

  return (
    <div className={className}>
      <label id={labelId} htmlFor={id} className="mb-2 block text-[0.875rem] leading-5 font-medium text-ink">
        {label}
      </label>
      {children(id, labelId)}
    </div>
  )
}
