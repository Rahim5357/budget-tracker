/** An alert level exactly as the API sends it. */
export interface AlertDto {
  id: string
  /** Whole percentage of a budget's limit, 1 to 100. */
  percent: number
  created_at: string
}

/** An alert level as the frontend uses it: a choice in a budget's "Alert me at" menu. */
export interface Alert {
  id: string
  /** Whole percentage of a budget's limit, 1 to 100. */
  percent: number
}

/** Body of POST /alert: an alert level before the server gives it an id. */
export type NewAlertDto = Pick<AlertDto, 'percent'>
