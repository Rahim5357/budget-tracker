import { Suspense, useEffect } from 'react'
import { AppLayout } from '../components/layout/AppLayout'
import { PageLoader } from '../components/ui/PageLoader'
import { APP_NAME, FALLBACK_ROUTE, ROUTES, type RouteKey } from '../constants/routes'
import { navigate, usePathname } from '../router/history'
import { RouteOutlet } from './RouteOutlet'

const ROUTE_KEYS = Object.keys(ROUTES) as RouteKey[]

function findRouteKey(pathname: string): RouteKey | undefined {
  return ROUTE_KEYS.find((key) => ROUTES[key].path === pathname)
}

export function AppRouter() {
  const pathname = usePathname()
  const routeKey = findRouteKey(pathname)

  useEffect(() => {
    if (!routeKey) {
      navigate(ROUTES[FALLBACK_ROUTE].path, { replace: true })
      return
    }
    document.title = `${ROUTES[routeKey].title} · ${APP_NAME}`
  }, [routeKey])

  return (
    <AppLayout activePath={pathname}>
      {/* Keyed by route so a page that is still loading never shows the previous page. */}
      <Suspense key={routeKey} fallback={<PageLoader />}>
        {routeKey ? <RouteOutlet routeKey={routeKey} /> : <PageLoader />}
      </Suspense>
    </AppLayout>
  )
}
