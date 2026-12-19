import { useCallback, useState } from 'react'
import type { ActiveFilter } from './types'

export function useActiveFilters(initialFilters: readonly ActiveFilter[]) {
  const [filters, setFilters] = useState<readonly ActiveFilter[]>(initialFilters)
  const clearFilters = useCallback(() => setFilters([]), [])

  return { filters, clearFilters }
}
