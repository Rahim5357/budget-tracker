/** A category exactly as the API sends it. */
export interface CategoryDto {
  id: string
  name: string
}

/** A category as the frontend uses it. */
export interface Category {
  id: string
  name: string
}

/** Body of POST /category: a category before the server gives it an id. */
export type NewCategoryDto = Omit<CategoryDto, 'id'>
