import { useRef, type ChangeEvent } from 'react'
import { PaperclipIcon, XIcon } from '../../../components/icons'
import { IconButton } from '../../../components/ui/IconButton'
import { RECEIPT_ACCEPT } from '../constants'

interface ReceiptPickerProps {
  /** Id for the file input, so the field label points at it. */
  id: string
  /** Name of the chosen file, or empty for none. */
  fileName: string
  onFileNameChange: (fileName: string) => void
  describedBy?: string
}

/**
 * A dashed drop-style box that opens the file chooser. The API keeps a receipt
 * as text, so only the file's name is saved for now.
 */
export function ReceiptPicker({ id, fileName, onFileNameChange, describedBy }: ReceiptPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFileNameChange(event.target.files?.[0]?.name ?? '')
  }

  const removeFile = () => {
    if (inputRef.current) inputRef.current.value = ''
    onFileNameChange('')
    inputRef.current?.focus()
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={RECEIPT_ACCEPT}
        onChange={handleChange}
        aria-describedby={describedBy}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className={
          'flex h-11 cursor-pointer items-center gap-2.5 rounded-control border border-dashed border-input-border bg-card px-3.5 text-body transition-colors ' +
          'hover:border-ink-muted/60 hover:bg-background ' +
          'peer-focus-visible:border-primary peer-focus-visible:ring-3 peer-focus-visible:ring-primary/15 ' +
          (fileName ? 'pr-11 text-ink' : 'text-ink-muted')
        }
      >
        <PaperclipIcon className="size-[18px] shrink-0 text-ink-secondary" />
        <span className="truncate">{fileName || 'Attach a photo or PDF'}</span>
      </label>
      {fileName && (
        <IconButton
          icon={XIcon}
          label="Remove receipt"
          onClick={removeFile}
          className="absolute top-1.5 right-1.5"
        />
      )}
    </div>
  )
}
