import type { ApiResponse } from '../types/api'
import type {
  NewTransaction,
  NewTransactionDto,
  Transaction,
  TransactionDto,
} from '../types/transaction'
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

function toNewTransactionDto(transaction: NewTransaction): NewTransactionDto {
  return {
    type: transaction.type,
    date: transaction.date,
    description: transaction.description,
    category: transaction.category,
    payment_method: transaction.paymentMethod,
    amount: transaction.amount,
    repeat: transaction.repeat,
    receipt: transaction.receipt,
    notes: transaction.notes,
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

    /** POST /transaction: saves a new transaction and refetches the list. */
    createTransaction: build.mutation<Transaction, NewTransaction>({
      query: (transaction) => ({
        url: '/transaction',
        method: 'POST',
        body: toNewTransactionDto(transaction),
      }),
      transformResponse: (response: ApiResponse<TransactionDto>) => {
        if (!response.data) throw new Error('The server did not return the saved transaction.')
        return toTransaction(response.data)
      },
      invalidatesTags: [TRANSACTIONS_LIST_TAG],
    }),
  }),
})

export const { useGetTransactionsQuery, useCreateTransactionMutation } = transactionsApi
