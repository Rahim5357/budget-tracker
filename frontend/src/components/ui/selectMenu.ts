import { createContext, useContext } from 'react'

export interface SelectMenu {
  /** Closes the menu and refocuses its button. */
  closeMenu: () => void
}

export const SelectMenuContext = createContext<SelectMenu | null>(null)

/** For controls inside a Select's `footer`, to close the menu. */
export function useSelectMenu(): SelectMenu {
  const menu = useContext(SelectMenuContext)
  if (!menu) throw new Error('useSelectMenu must be used inside a Select footer.')
  return menu
}
