import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { CURRENCY_OPTIONS } from '../constants'
import { SettingsCard } from './SettingsCard'

/** Name, email and currency. UI only: Save changes doesn't save anything yet. */
export function ProfileSection({ id }: { id: string }) {
  const [currency, setCurrency] = useState('INR')

  return (
    <SettingsCard id={id} title="Profile & preferences" clip={false}>
      <form onSubmit={(event) => event.preventDefault()} className="mt-4 grid gap-5 tablet:grid-cols-2">
        <Field label="Full name">
          {(fieldId) => <Input id={fieldId} name="name" autoComplete="name" placeholder="Your name" />}
        </Field>
        <Field label="Email">
          {(fieldId) => (
            <Input id={fieldId} name="email" type="email" autoComplete="email" placeholder="you@example.com" />
          )}
        </Field>
        <Field label="Currency">
          {(fieldId, labelId) => (
            <Select
              id={fieldId}
              labelledBy={labelId}
              options={CURRENCY_OPTIONS}
              value={currency}
              onValueChange={setCurrency}
            />
          )}
        </Field>
        <div className="flex justify-end tablet:col-span-2">
          <Button type="submit">Save changes</Button>
        </div>
      </form>
    </SettingsCard>
  )
}
