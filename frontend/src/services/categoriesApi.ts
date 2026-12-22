import type { ApiResponse } from '../types/api'
import type { Category, CategoryDto, NewCategoryDto } from '../types/category'
import { API_TAGS, baseApi } from './baseApi'

const CATEGORIES_LIST_TAG = { type: API_TAGS.category, id: 'LIST' } as const

function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name }
}

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /categories: every saved category, oldest first. */
    getCategories: build.query<Category[], void>({
      query: () => '/categories',
      transformResponse: (response: ApiResponse<CategoryDto[]>) => (response.data ?? []).map(toCategory),
      providesTags: (categories = []) => [
        ...categories.map(({ id }) => ({ type: API_TAGS.category, id })),
        CATEGORIES_LIST_TAG,
      ],
    }),

    /** POST /category: saves a new category and refetches the list. A 409 means one with that name exists. */
    createCategory: build.mutation<Category, NewCategoryDto>({
      query: (category) => ({ url: '/category', method: 'POST', body: category }),
      transformResponse: (response: ApiResponse<CategoryDto>) => {
        if (!response.data) throw new Error('The server did not return the saved category.')
        return toCategory(response.data)
      },
      invalidatesTags: [CATEGORIES_LIST_TAG],
    }),
  }),
})

export const { useGetCategoriesQuery, useCreateCategoryMutation } = categoriesApi
