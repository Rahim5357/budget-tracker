import { APP_NAME, ROUTES } from '../../constants/routes'
import { Link } from '../../router/Link'
import { WalletIcon } from '../icons'

export function AppLogo() {
  return (
    <Link
      to={ROUTES.dashboard.path}
      className="flex items-center gap-3 rounded-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="flex size-[34px] shrink-0 items-center justify-center rounded-control bg-primary text-white">
        <WalletIcon className="size-5" />
      </span>
      <span className="font-display text-[1.0625rem] font-semibold whitespace-nowrap text-ink">
        {APP_NAME}
      </span>
    </Link>
  )
}
