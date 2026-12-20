import { useId, type ReactNode } from 'react'
import { AlertCircleIcon } from '../icons'

interface FieldProps {
  label: string
  /**
   * Renders the control, given the id the label points to, the label's own id
   * (for controls such as Select whose popup also needs naming), and the ids of
   * the hint and error text, for the control's `aria-describedby`.
   */
  children: (id: string, labelId: string, describedBy: string | undefined) => ReactNode
  /** Short help shown under the control. */
  hint?: ReactNode
  /** What is wrong with the value. Replaces the hint's colour, not the hint. */
  error?: string
  /** Adds "(optional)" after the label. */
  optional?: boolean
  /**
   * For a group of controls such as radio buttons: the label becomes plain text
   * that the group names itself with (aria-labelledby) instead of a <label>.
   */
  group?: boolean
  className?: string
}

const LABEL_CLASSES = 'mb-2 block text-[0.875rem] leading-5 font-medium text-ink'

/** A label stacked above a form control, with optional help and error text below. */
export function Field({
  label,
  children,
  hint,
  error,
  optional = false,
  group = false,
  className,
}: FieldProps) {
  const id = useId()
  const labelId = `${id}-label`
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  const labelContent = (
    <>
      {label}
      {optional && <span className="font-normal text-ink-muted"> (optional)</span>}
    </>
  )

  return (
    <div className={className}>
      {group ? (
        <span id={labelId} className={LABEL_CLASSES}>
          {labelContent}
        </span>
      ) : (
        <label id={labelId} htmlFor={id} className={LABEL_CLASSES}>
          {labelContent}
        </label>
      )}
      {children(id, labelId, describedBy)}
      {hint && (
        <p id={hintId} className="mt-1.5 text-helper text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 flex items-start gap-1.5 text-helper font-medium text-danger-text">
          <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}
    </div>
  )
}
