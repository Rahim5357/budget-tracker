import type { ApiResponse } from '../types/api'
import type { Alert, AlertDto, NewAlertDto } from '../types/alert'
import { API_TAGS, baseApi } from './baseApi'

const ALERTS_LIST_TAG = { type: API_TAGS.alert, id: 'LIST' } as const

function toAlert(dto: AlertDto): Alert {
  return { id: dto.id, percent: dto.percent }
}

export const alertsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /alerts: every saved alert level, lowest first. */
    getAlerts: build.query<Alert[], void>({
      query: () => '/alerts',
      transformResponse: (response: ApiResponse<AlertDto[]>) => (response.data ?? []).map(toAlert),
      providesTags: (alerts = []) => [...alerts.map(({ id }) => ({ type: API_TAGS.alert, id })), ALERTS_LIST_TAG],
    }),

    /** POST /alert: saves a new alert level and refetches the list. A 409 means that level exists. */
    createAlert: build.mutation<Alert, NewAlertDto>({
      query: (alert) => ({ url: '/alert', method: 'POST', body: alert }),
      transformResponse: (response: ApiResponse<AlertDto>) => {
        if (!response.data) throw new Error('The server did not return the saved alert level.')
        return toAlert(response.data)
      },
      invalidatesTags: [ALERTS_LIST_TAG],
    }),
  }),
})

export const { useGetAlertsQuery, useCreateAlertMutation } = alertsApi
