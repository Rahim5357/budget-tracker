import { useState } from 'react'
import { PageContainer } from '../../components/layout/PageContainer'
import { PageHeader } from '../../components/layout/PageHeader'
import { ROUTES } from '../../constants/routes'
import { CategoriesSection } from './components/CategoriesSection'
import { NotificationsSection } from './components/NotificationsSection'
import { ProfileSection } from './components/ProfileSection'
import { SecuritySection } from './components/SecuritySection'
import { SettingsNav } from './components/SettingsNav'
import type { SettingsSectionId } from './types'

function sectionElementId(id: SettingsSectionId): string {
  return `settings-${id}`
}

/**
 * Profile, categories, notifications and security & data, with a side menu that jumps between them.
 * UI only for now: nothing is loaded from or saved to the API.
 */
export default function SettingsPage() {
  const [active, setActive] = useState<SettingsSectionId>('profile')

  const goToSection = (id: SettingsSectionId) => {
    setActive(id)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(sectionElementId(id))?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <PageContainer width="wide">
      <PageHeader title={ROUTES.settings.title} subtitle="Your profile, categories, alerts and data" />
      <div className="grid gap-5 desktop:grid-cols-[13.5rem_minmax(0,1fr)] desktop:items-start desktop:gap-7">
        <div className="desktop:sticky desktop:top-6">
          <SettingsNav active={active} onSelect={goToSection} />
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <ProfileSection id={sectionElementId('profile')} />
          <CategoriesSection id={sectionElementId('categories')} />
          <NotificationsSection id={sectionElementId('notifications')} />
          <SecuritySection id={sectionElementId('security')} />
        </div>
      </div>
    </PageContainer>
  )
}
