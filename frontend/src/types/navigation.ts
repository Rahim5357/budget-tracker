import type { ComponentType, SVGProps } from 'react'

export interface RouteMeta {
  path: string
  title: string
}

export type IconComponent = ComponentType<SVGProps<SVGSVGElement>>

export interface NavItem {
  path: string
  label: string
  icon: IconComponent
}
