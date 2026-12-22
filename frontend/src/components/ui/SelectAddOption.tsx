import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react'
import { PlusIcon } from '../icons'
import { Button } from './Button'
import { Input } from './Input'
import { useSelectMenu } from './selectMenu'

interface SelectAddOptionProps {
  /** Text on the collapsed row, such as "New category". */
  label: string
  /** Names the text box for screen readers, such as "New category name". */
  inputLabel: string
  placeholder?: string
  /** Longest name accepted. */
  maxLength?: number
  /** Keyboard to show on touch screens, such as "numeric". */
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  /** Whether the trimmed text can be added. Add stays disabled until it is. Default: not empty. */
  isValid?: (name: string) => boolean
  /** Gets the trimmed name, once it passes `isValid`. The caller adds it (or picks a matching option) and selects it. */
  onAdd: (name: string) => void
  /** Show the text box straight away, without the "+ New …" row. For a menu with nothing else in it. */
  startOpen?: boolean
}

/**
 * A Select `footer` for adding an option: a "+ New …" row that opens a text box and an Add button.
 * Enter adds without submitting the surrounding form; Escape closes the menu.
 */
export function SelectAddOption({
  label,
  inputLabel,
  placeholder,
  maxLength = 40,
  inputMode,
  isValid = Boolean,
  onAdd,
  startOpen = false,
}: SelectAddOptionProps) {
  const { closeMenu } = useSelectMenu()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isAdding, setIsAdding] = useState(startOpen)
  const [name, setName] = useState('')
  const trimmedName = name.trim()
  const canAdd = isValid(trimmedName)

  useEffect(() => {
    if (isAdding) inputRef.current?.focus()
  }, [isAdding])

  const add = () => {
    if (!canAdd) return
    onAdd(trimmedName)
    closeMenu()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeMenu()
    }
  }

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      // Stop Enter from submitting the form the Select sits in.
      event.preventDefault()
      add()
    }
  }

  return (
    <div onKeyDown={handleKeyDown} className="mt-1.5 border-t border-line pt-1.5">
      {isAdding ? (
        <div className="flex gap-2 p-0.5">
          <Input
            ref={inputRef}
            aria-label={inputLabel}
            placeholder={placeholder}
            autoComplete="off"
            inputMode={inputMode}
            maxLength={maxLength}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={handleInputKeyDown}
            className="min-w-0 flex-1"
          />
          <Button onClick={add} disabled={!canAdd} className="px-4">
            Add
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-nav px-3 text-body font-semibold text-primary hover:bg-background focus-visible:outline-2 focus-visible:outline-primary"
        >
          <PlusIcon className="size-[18px] shrink-0" strokeWidth={2.25} />
          {label}
        </button>
      )}
    </div>
  )
}
