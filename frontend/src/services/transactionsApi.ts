import type { ApiResponse } from '../types/api'
import type { Transaction, TransactionDto } from '../types/transaction'
import { API_TAGS, baseApi } from './baseApi'

const TRANSACTIONS_LIST_TAG = { type: API_TAGS.transaction, id: 'LIST' } as const

function toTransaction(dto: TransactionDto): Transaction {
  return {
    id: dto.id,
    type: dto.type,
    date: dto.date,
    description: dto.description,
    category: dto.category,
    paymentMethod: dto.payment_method,
    amount: Number(dto.amount),
    repeat: dto.repeat,
    receipt: dto.receipt,
    notes: dto.notes,
  }
}

export const transactionsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    /** GET /transactions: every transaction, newest first. */
    getTransactions: build.query<Transaction[], void>({
      query: () => '/transactions',
      transformResponse: (response: ApiResponse<TransactionDto[]>) =>
        (response.data ?? []).map(toTransaction),
      providesTags: (transactions = []) => [
        ...transactions.map(({ id }) => ({ type: API_TAGS.transaction, id })),
        TRANSACTIONS_LIST_TAG,
      ],
    }),
  }),
})

export const { useGetTransactionsQuery } = transactionsApi
