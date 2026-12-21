export type PageItem = number | 'ellipsis-start' | 'ellipsis-end'

const MAX_PAGES_WITHOUT_ELLIPSIS = 7

/** Page numbers to show: all of them when few, otherwise first, last and the current page's neighbours. */
export function getPageItems(currentPage: number, pageCount: number): PageItem[] {
  if (pageCount <= MAX_PAGES_WITHOUT_ELLIPSIS) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  const start = Math.max(2, currentPage - 1)
  const end = Math.min(pageCount - 1, currentPage + 1)
  const items: PageItem[] = [1]

  if (start > 2) items.push('ellipsis-start')
  for (let page = start; page <= end; page += 1) items.push(page)
  if (end < pageCount - 1) items.push('ellipsis-end')
  items.push(pageCount)

  return items
}

export function getPageCount(itemCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(itemCount / pageSize))
}

export function paginate<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize
  return items.slice(start, start + pageSize)
}
